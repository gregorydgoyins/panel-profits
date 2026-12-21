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

update public.cbse_vault_equity_registry r
set cgc_census_total = coalesce((m.cgc_census->>'total')::numeric, 0)
from public.comics_market m
where m.asset_id = r.source_instrument_id
  and m.cgc_census is not null;
