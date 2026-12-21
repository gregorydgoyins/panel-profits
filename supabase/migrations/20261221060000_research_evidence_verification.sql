-- Research evidence is an audit ledger, not a replacement for CGC or publisher data.
-- A row becomes publishable only after an explicit review status is recorded.
create table if not exists public.comic_research_evidence (
  id uuid primary key default gen_random_uuid(),
  catalog_id text not null,
  field_name text not null,
  value_numeric numeric,
  value_text text,
  unit text,
  source_kind text not null check (source_kind in (
    'CGC_CENSUS','PUBLISHER_PRINT_RUN','USPS_CIRCULATION','COMICHRON','DIAMOND',
    'GCD','PRINTRUN','GPANALYSIS','SLABDATA','AUCTION','DEALER_ASK'
  )),
  source_url text not null,
  source_locator text not null default '',
  source_observed_at date,
  fetched_at timestamptz,
  source_sha256 text,
  extraction_method text not null default 'MANIFEST_REVIEW',
  review_status text not null default 'DRAFT' check (review_status in ('DRAFT','REVIEWED','VERIFIED','REJECTED')),
  verification_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (catalog_id, field_name, source_kind, source_url, source_locator)
);

create index if not exists comic_research_evidence_catalog_idx
  on public.comic_research_evidence(catalog_id, field_name, review_status);

alter table public.comic_research_evidence enable row level security;
drop policy if exists "public read research evidence" on public.comic_research_evidence;
create policy "public read research evidence"
  on public.comic_research_evidence for select to anon, authenticated using (true);

alter table public.comic_edition_population_models
  add column if not exists census_share_low numeric,
  add column if not exists census_share_high numeric,
  add column if not exists verification_status text not null default 'REVIEWED',
  add column if not exists verification_notes text not null default '';

alter table public.comic_edition_population_models
  drop constraint if exists comic_edition_population_models_share_range_check;
alter table public.comic_edition_population_models
  add constraint comic_edition_population_models_share_range_check
  check (
    census_share > 0 and census_share <= 1 and
    (census_share_low is null or (census_share_low > 0 and census_share_low <= 1)) and
    (census_share_high is null or (census_share_high > 0 and census_share_high <= 1)) and
    (census_share_low is null or census_share_high is null or census_share_low <= census_share_high)
  );

alter table public.comic_edition_population_models
  drop constraint if exists comic_edition_population_models_verification_status_check;
alter table public.comic_edition_population_models
  add constraint comic_edition_population_models_verification_status_check
  check (verification_status in ('DRAFT','REVIEWED','VERIFIED','REJECTED'));

-- ASM #300: keep the prior model, but correct it from an unjustified point estimate
-- to the externally sourced 2%–10% audit range. The runtime still multiplies the
-- live pooled legacy CGC 9.8 row, so this seed never hardcodes a census count.
update public.comic_edition_population_models
set census_share = 0.06,
    census_share_low = 0.02,
    census_share_high = 0.10,
    verification_status = 'VERIFIED',
    verification_notes = 'Verified range model. CGC legacy population is pooled/unclassified; Newsstand count is not a separate CGC row. 2%–10% is an external market-audit range, not a direct census split.',
    source_claim = 'GPAnalysis/SlabData market audits support a 2%–10% high-grade Newsstand share range; applied to the pooled legacy CGC 9.8 census only as a modeled estimate.'
where catalog_id = '3374067'
  and edition = 'newsstand'
  and grade = '9.8';
