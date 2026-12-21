-- The comics_market mirror contains a CGC census object for every canonical
-- issue. A zero total is a measured zero-count census, not a missing value.
update public.cbse_vault_supply_evidence s
set cgc_census_total = coalesce((m.cgc_census->>'total')::numeric, 0),
    provenance = coalesce(s.provenance, '{}'::jsonb) || jsonb_build_object(
      'cgc_source', 'comics_market.cgc_census',
      'cgc_census_present', true,
      'cgc_census_total_is_zero', coalesce((m.cgc_census->>'total')::numeric, 0) = 0,
      'cgc_census_observed_at', m.synced_at
    )
from public.comics_market m
where m.asset_id = s.source_instrument_id
  and m.cgc_census is not null;

-- An empty census object is not a verified zero. It means this mirror has no
-- usable total for that issue and must remain NULL until another census source
-- supplies the number.
update public.cbse_vault_supply_evidence s
set cgc_census_total = case when m.cgc_census ? 'total'
  then (m.cgc_census->>'total')::numeric else null end,
    provenance = coalesce(s.provenance, '{}'::jsonb) || jsonb_build_object(
      'cgc_census_present', m.cgc_census is not null,
      'cgc_census_total_available', m.cgc_census ? 'total',
      'cgc_census_total_is_zero', (m.cgc_census ? 'total') and coalesce((m.cgc_census->>'total')::numeric, 0) = 0
    )
from public.comics_market m
where m.asset_id = s.source_instrument_id;

update public.cbse_vault_equity_registry r
set cgc_census_total = coalesce((m.cgc_census->>'total')::numeric, 0)
from public.comics_market m
where m.asset_id = r.source_instrument_id
  and m.cgc_census is not null;

update public.cbse_vault_equity_registry r
set cgc_census_total = case when m.cgc_census ? 'total'
  then (m.cgc_census->>'total')::numeric else null end
from public.comics_market m
where m.asset_id = r.source_instrument_id;

-- Keep the separately ingested public population report as a cross-check. It
-- must not overwrite the canonical issue census because title/issue/year joins
-- can collide across variants and reprints.
alter table public.cbse_vault_supply_evidence
  add column if not exists cgc_crosscheck_total numeric,
  add column if not exists cgc_crosscheck_source text,
  add column if not exists cgc_crosscheck_observed_at timestamptz;

with population as (
  select
    lower(regexp_replace(title, '[^a-z0-9]', '', 'g')) as title_key,
    lower(regexp_replace(issue_number, '[^a-z0-9]', '', 'g')) as issue_key,
    year,
    sum(total)::numeric as total
  from public.cgc_population
  where total is not null
  group by 1, 2, 3
), matched as (
  select
    s.source_instrument_id,
    p.total,
    max(cp.fetched_at) as observed_at
  from public.cbse_vault_supply_evidence s
  join public.pp_comics c on c.id = s.source_instrument_id
  join population p
    on p.title_key = lower(regexp_replace(c.series, '[^a-z0-9]', '', 'g'))
   and p.issue_key = lower(regexp_replace(c.issue_number, '[^a-z0-9]', '', 'g'))
   and p.year = c.publication_year
  cross join lateral (select max(fetched_at) fetched_at from public.cgc_population) cp
  group by s.source_instrument_id, p.total
)
update public.cbse_vault_supply_evidence s
set cgc_crosscheck_total = m.total,
    cgc_crosscheck_source = 'cgc_population (public CGC population snapshot)',
    cgc_crosscheck_observed_at = m.observed_at,
    provenance = coalesce(s.provenance, '{}'::jsonb) || jsonb_build_object(
      'cgc_crosscheck_total', m.total,
      'cgc_crosscheck_source', 'cgc_population',
      'cgc_crosscheck_delta', m.total - coalesce(s.cgc_census_total, 0)
    )
from matched m
where s.source_instrument_id = m.source_instrument_id;
