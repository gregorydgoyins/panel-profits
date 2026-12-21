create table if not exists public.comic_edition_population_models (
  id uuid primary key default gen_random_uuid(),
  catalog_id text not null,
  base_catalog_id text,
  edition text not null,
  grade text not null,
  model_kind text not null,
  source_name text not null,
  source_url text not null,
  source_claim text not null,
  base_population_source text not null default 'CGC_DIRECT_CENSUS',
  census_share numeric not null check (census_share > 0 and census_share <= 1),
  confidence text not null default 'MEDIUM',
  observed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (catalog_id, edition, grade, source_url)
);

comment on table public.comic_edition_population_models is
  'Source-backed modeled edition populations. These are estimates, never direct CGC census rows.';

alter table public.comic_edition_population_models enable row level security;
drop policy if exists "public read edition population models" on public.comic_edition_population_models;
create policy "public read edition population models"
  on public.comic_edition_population_models for select to anon, authenticated using (true);

insert into public.comic_edition_population_models (
  catalog_id, base_catalog_id, edition, grade, model_kind,
  source_name, source_url, source_claim, census_share, confidence
) values (
  '3374067', '2315040', 'newsstand', '9.8',
  'EDITION_SHARE_X_VERIFIED_BASE_CENSUS',
  'GPAnalysis',
  'https://comics.gpanalysis.com/news/2021/newsstand-direct-edition-data-where-gpanalysis-is-leading-the-way',
  'GPAnalysis reports that Newsstand editions represent approximately 2% of CGC 9.8 Amazing Spider-Man #300 copies in its edition breakdown.',
  0.02,
  'MEDIUM'
)
on conflict (catalog_id, edition, grade, source_url) do update set
  base_catalog_id = excluded.base_catalog_id,
  model_kind = excluded.model_kind,
  source_name = excluded.source_name,
  source_claim = excluded.source_claim,
  census_share = excluded.census_share,
  confidence = excluded.confidence,
  observed_at = now();
