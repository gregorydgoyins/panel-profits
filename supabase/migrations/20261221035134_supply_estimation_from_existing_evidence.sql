alter table public.cbse_vault_equity_registry
  add column if not exists publication_year integer,
  add column if not exists print_run_estimate numeric,
  add column if not exists print_run_method text,
  add column if not exists print_run_is_estimate boolean,
  add column if not exists comichron_units numeric,
  add column if not exists cgc_census_total numeric,
  add column if not exists supply_estimate_low numeric,
  add column if not exists supply_estimate_high numeric,
  add column if not exists supply_estimate_midpoint numeric,
  add column if not exists supply_estimate_method text not null default 'UNMEASURED',
  add column if not exists supply_confidence text not null default 'UNMEASURED',
  add column if not exists supply_observed_at timestamptz;

create table if not exists public.cbse_vault_supply_evidence (
  source_instrument_id text primary key,
  publication_year integer,
  print_run_estimate numeric,
  print_run_method text,
  print_run_is_estimate boolean,
  comichron_units numeric,
  cgc_census_total numeric,
  observed_supply_high numeric,
  supply_estimate_low numeric,
  supply_estimate_high numeric,
  supply_estimate_midpoint numeric,
  supply_estimate_method text not null,
  supply_confidence text not null,
  observed_at timestamptz,
  catalog_sales_volume numeric,
  provenance jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.cbse_vault_supply_evidence enable row level security;
drop policy if exists "public read vault supply evidence" on public.cbse_vault_supply_evidence;
create policy "public read vault supply evidence" on public.cbse_vault_supply_evidence for select to anon, authenticated using (true);
create index if not exists cbse_vault_supply_evidence_method_idx on public.cbse_vault_supply_evidence(supply_estimate_method);
create index if not exists cbse_vault_supply_evidence_year_idx on public.cbse_vault_supply_evidence(publication_year);

with print_runs as (
  select
    catalog_id,
    max(print_run) as print_run,
    bool_and(coalesce(is_estimate, true)) as is_estimate,
    max(method) as method,
    max(computed_at) as computed_at
  from public.comic_print_runs
  where print_run is not null and print_run > 0
  group by catalog_id
), market as (
  select
    asset_id,
    max(publication_year) as publication_year,
    max(comichron_units) as comichron_units,
    max(case
      when (cgc_census->>'total') ~ '^[0-9]+(\\.[0-9]+)?$'
      then (cgc_census->>'total')::numeric
    end) as census_total,
    max(synced_at) as synced_at
  from public.comics_market
  group by asset_id
), observed_by_year as (
  select
    coalesce(m.publication_year, p.publication_year) as publication_year,
    percentile_cont(0.5) within group (order by coalesce(pr.print_run, m.comichron_units)) as median_observed_supply
  from public.pp_comics p
  left join print_runs pr on pr.catalog_id = p.id
  left join market m on m.asset_id = p.id
  where coalesce(pr.print_run, m.comichron_units) > 0
  group by coalesce(m.publication_year, p.publication_year)
), global_observed as (
  select percentile_cont(0.5) within group (order by coalesce(pr.print_run, m.comichron_units)) as median_observed_supply
  from public.pp_comics p
  left join print_runs pr on pr.catalog_id = p.id
  left join market m on m.asset_id = p.id
  where coalesce(pr.print_run, m.comichron_units) > 0
)
update public.cbse_vault_equity_registry r
set publication_year = p.publication_year,
    print_run_estimate = pr.print_run,
    print_run_method = pr.method,
    print_run_is_estimate = pr.is_estimate,
    comichron_units = m.comichron_units,
    cgc_census_total = m.census_total,
    supply_estimate_low = case
      when coalesce(m.census_total, 0) > 0 then m.census_total
      else null
    end,
    supply_estimate_high = case
      when coalesce(pr.print_run, m.comichron_units) > 0 then coalesce(pr.print_run, m.comichron_units)
      when coalesce(m.census_total, 0) > 0 then m.census_total / 0.001
      else coalesce(oy.median_observed_supply, go.median_observed_supply)
    end,
    supply_estimate_midpoint = case
      when coalesce(m.census_total, 0) > 0 and coalesce(pr.print_run, m.comichron_units) > 0
        then (m.census_total + coalesce(pr.print_run, m.comichron_units)) / 2
      when coalesce(m.census_total, 0) > 0
        then (m.census_total + m.census_total / 0.001) / 2
      else coalesce(pr.print_run, m.comichron_units, oy.median_observed_supply, go.median_observed_supply)
    end,
    supply_estimate_method = case
      when m.census_total > 0 and coalesce(pr.print_run, m.comichron_units) > 0 then 'CGC_DERIVED_PRINT_RUN_RANGE'
      when m.census_total > 0 then 'CGC_DERIVED_SURVIVORSHIP_RANGE'
      when pr.print_run > 0 then 'PRINT_RUN_UPPER_BOUND'
      when m.comichron_units > 0 then 'COMICHRON_UPPER_BOUND'
      when coalesce(oy.median_observed_supply, go.median_observed_supply) > 0 then 'ERA_DERIVED_MEDIAN_PROXY'
      else 'UNMEASURED'
    end,
    supply_confidence = case
      when pr.print_run > 0 and coalesce(pr.is_estimate, true) = false then 'HIGH'
      when m.census_total > 0 and (pr.print_run > 0 or m.comichron_units > 0) then 'MEDIUM'
      when pr.print_run > 0 or m.comichron_units > 0 then 'MEDIUM'
      when m.census_total > 0 then 'LOW'
      when coalesce(oy.median_observed_supply, go.median_observed_supply) > 0 then 'LOW'
      else 'UNMEASURED'
    end,
    supply_observed_at = greatest(pr.computed_at, m.synced_at)
from public.pp_comics p
left join print_runs pr on pr.catalog_id = p.id
left join market m on m.asset_id = p.id
left join observed_by_year oy on oy.publication_year = coalesce(m.publication_year, p.publication_year)
cross join global_observed go
where r.source_catalog = 'pp_comics' and r.source_instrument_id = p.id;

insert into public.cbse_vault_supply_evidence (
  source_instrument_id, publication_year, print_run_estimate, print_run_method,
  print_run_is_estimate, comichron_units, cgc_census_total, supply_estimate_low,
  supply_estimate_high, supply_estimate_midpoint, supply_estimate_method,
  supply_confidence, observed_at, provenance
)
select source_instrument_id, publication_year, print_run_estimate, print_run_method,
  print_run_is_estimate, comichron_units, cgc_census_total, supply_estimate_low,
  supply_estimate_high, supply_estimate_midpoint, supply_estimate_method,
  supply_confidence, supply_observed_at, provenance
from public.cbse_vault_equity_registry
where source_catalog = 'pp_comics'
on conflict (source_instrument_id) do update set
  publication_year = excluded.publication_year,
  print_run_estimate = excluded.print_run_estimate,
  print_run_method = excluded.print_run_method,
  print_run_is_estimate = excluded.print_run_is_estimate,
  comichron_units = excluded.comichron_units,
  cgc_census_total = excluded.cgc_census_total,
  supply_estimate_low = excluded.supply_estimate_low,
  supply_estimate_high = excluded.supply_estimate_high,
  supply_estimate_midpoint = excluded.supply_estimate_midpoint,
  supply_estimate_method = excluded.supply_estimate_method,
  supply_confidence = excluded.supply_confidence,
  observed_at = excluded.observed_at,
  provenance = excluded.provenance;

create index if not exists cbse_vault_equity_registry_supply_method_idx
  on public.cbse_vault_equity_registry (supply_estimate_method);
create index if not exists cbse_vault_equity_registry_supply_year_idx
  on public.cbse_vault_equity_registry (publication_year);

update public.cbse_central_vaults
set physical_custody_status = 'ESTIMATED_SUPPLY_CUSTODY_UNMEASURED',
    provenance = coalesce(provenance, '{}'::jsonb) || jsonb_build_object(
      'supply_estimation', 'print_runs_plus_comichron_plus_cgc_census',
      'updated_at', now()
    )
where vault_code = 'CBSE_IMF';
