-- Print-run evidence is not the same thing as CGC census.
-- This table stores observations from publisher/postal records and distribution
-- sources without collapsing their different coverage scopes into one number.
create table if not exists public.comic_print_run_evidence (
  id uuid primary key default gen_random_uuid(),
  catalog_id text not null,
  source_kind text not null check (source_kind in (
    'PUBLISHER_PRINT_RUN_EXACT',
    'USPS_STATEMENT_NET_PRESS_RUN',
    'USPS_STATEMENT_PAID_CIRCULATION',
    'DIAMOND_COMICHRON_DIRECT_MARKET',
    'COMICHRON_UNIT_ESTIMATE',
    'CATALOG_MODEL'
  )),
  print_run integer check (print_run is null or print_run > 0),
  paid_circulation integer check (paid_circulation is null or paid_circulation > 0),
  direct_market_units integer check (direct_market_units is null or direct_market_units > 0),
  source_url text,
  source_locator text,
  source_observed_at date,
  is_exact boolean not null default false,
  confidence text not null default 'DOCUMENTED_ESTIMATE' check (confidence in ('EXACT','DOCUMENTED_ESTIMATE','MODELLED')),
  notes text not null default '',
  ingested_at timestamptz not null default now(),
  unique (catalog_id, source_kind, source_url, source_locator, source_observed_at)
);

alter table public.comic_print_runs
  add column if not exists source_tier integer,
  add column if not exists coverage_scope text,
  add column if not exists is_total_print_run boolean not null default false,
  add column if not exists evidence_id uuid references public.comic_print_run_evidence(id);

create index if not exists comic_print_run_evidence_catalog_idx
  on public.comic_print_run_evidence(catalog_id);
create index if not exists comic_print_run_evidence_kind_idx
  on public.comic_print_run_evidence(source_kind, is_exact);
create index if not exists comic_print_runs_tier_idx
  on public.comic_print_runs(catalog_id, source_tier, is_total_print_run);

alter table public.comic_print_run_evidence enable row level security;
drop policy if exists "public read print run evidence" on public.comic_print_run_evidence;
create policy "public read print run evidence"
  on public.comic_print_run_evidence for select to anon, authenticated using (true);

-- Existing rows are preserved, but now carry their real meaning explicitly:
-- Diamond/Comichron is direct-market distribution evidence, not a total print run.
insert into public.comic_print_run_evidence (
  catalog_id, source_kind, direct_market_units, source_url, source_observed_at,
  is_exact, confidence, notes
)
select
  p.catalog_id,
  case when p.method = 'DIAMOND_ESTIMATE'
    then 'DIAMOND_COMICHRON_DIRECT_MARKET'
    else 'CATALOG_MODEL'
  end,
  p.print_run,
  p.source_url,
  p.computed_at::date,
  false,
  case when p.method = 'DIAMOND_ESTIMATE' then 'DOCUMENTED_ESTIMATE' else 'MODELLED' end,
  coalesce(p.source_note, '')
from public.comic_print_runs p
where p.method in ('DIAMOND_ESTIMATE','EXTRAPOLATED')
on conflict (catalog_id, source_kind, source_url, source_locator, source_observed_at) do nothing;

with ranked as (
  select distinct on (e.catalog_id)
    e.id,
    e.catalog_id,
    e.source_kind,
    e.print_run,
    e.paid_circulation,
    e.direct_market_units,
    e.source_url,
    e.is_exact,
    e.confidence,
    case e.source_kind
      when 'PUBLISHER_PRINT_RUN_EXACT' then 1
      when 'USPS_STATEMENT_NET_PRESS_RUN' then 2
      when 'USPS_STATEMENT_PAID_CIRCULATION' then 3
      when 'DIAMOND_COMICHRON_DIRECT_MARKET' then 4
      when 'COMICHRON_UNIT_ESTIMATE' then 5
      else 9
    end as tier
  from public.comic_print_run_evidence e
  order by e.catalog_id,
    case e.source_kind
      when 'PUBLISHER_PRINT_RUN_EXACT' then 1
      when 'USPS_STATEMENT_NET_PRESS_RUN' then 2
      when 'USPS_STATEMENT_PAID_CIRCULATION' then 3
      when 'DIAMOND_COMICHRON_DIRECT_MARKET' then 4
      when 'COMICHRON_UNIT_ESTIMATE' then 5
      else 9
    end,
    e.is_exact desc,
    e.ingested_at desc
)
update public.comic_print_runs p
set source_tier = r.tier,
    coverage_scope = case
      when r.source_kind in ('PUBLISHER_PRINT_RUN_EXACT','USPS_STATEMENT_NET_PRESS_RUN') then 'TOTAL_PRINT_RUN'
      when r.source_kind = 'USPS_STATEMENT_PAID_CIRCULATION' then 'PAID_CIRCULATION'
      when r.source_kind = 'DIAMOND_COMICHRON_DIRECT_MARKET' then 'NORTH_AMERICAN_DIRECT_MARKET'
      else 'MODELLED'
    end,
    is_total_print_run = r.source_kind in ('PUBLISHER_PRINT_RUN_EXACT','USPS_STATEMENT_NET_PRESS_RUN'),
    evidence_id = r.id,
    is_estimate = not r.is_exact,
    source_url = coalesce(r.source_url, p.source_url),
    source_note = case
      when r.source_kind = 'DIAMOND_COMICHRON_DIRECT_MARKET'
        then 'Direct-market distribution evidence only; excludes newsstand, subscriptions, international, and other channels. Not a total print run.'
      else p.source_note
    end
from ranked r
where p.catalog_id = r.catalog_id;

-- Make the supply dossier consume the best print-run evidence without changing
-- the CGC field: CGC remains the known graded census, never a print-run proxy.
update public.cbse_vault_supply_evidence s
set print_run_estimate = p.print_run,
    print_run_method = case when p.is_total_print_run then 'PUBLISHER_OR_POSTAL_TOTAL'
      when p.coverage_scope = 'NORTH_AMERICAN_DIRECT_MARKET' then 'DIAMOND_COMICHRON_DIRECT_MARKET'
      else p.method end,
    print_run_is_estimate = not p.is_total_print_run,
    comichron_units = case when p.coverage_scope = 'NORTH_AMERICAN_DIRECT_MARKET' then p.print_run else s.comichron_units end,
    provenance = coalesce(s.provenance, '{}'::jsonb) || jsonb_build_object(
      'print_run_source_tier', p.source_tier,
      'print_run_scope', p.coverage_scope,
      'print_run_is_total', p.is_total_print_run,
      'print_run_source_url', p.source_url
    )
from public.comic_print_runs p
where s.source_instrument_id = p.catalog_id;
