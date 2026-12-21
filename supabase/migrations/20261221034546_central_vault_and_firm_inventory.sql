-- The IMF-style vault is the system inventory registry. It is deliberately
-- separate from a player's portfolio and from the public market catalogue.
-- Firm custody below is a clearly-labelled simulation derived from the
-- already-stored firm AUM/specialty profiles; it is not a claim of real-world
-- physical custody.

create table if not exists public.cbse_central_vaults (
  id uuid primary key default gen_random_uuid(),
  vault_code text not null unique,
  vault_name text not null,
  universe_source text not null,
  registered_instrument_count bigint not null default 0,
  physical_custody_status text not null default 'UNMEASURED',
  model_version text not null default 'ALPHA_VAULT_1',
  provenance jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.cbse_central_vaults (
  vault_code, vault_name, universe_source, registered_instrument_count,
  physical_custody_status, provenance
)
select
  'CBSE_IMF',
  'CBSE Central Issue Vault',
  'pp_comics',
  count(*)::bigint,
  'UNMEASURED',
  jsonb_build_object('source_table', 'pp_comics', 'registered_at', now())
from public.pp_comics
on conflict (vault_code) do update set
  registered_instrument_count = excluded.registered_instrument_count,
  universe_source = excluded.universe_source,
  updated_at = now();

create table if not exists public.cbse_vault_equity_registry (
  id uuid primary key default gen_random_uuid(),
  vault_id uuid not null references public.cbse_central_vaults(id) on delete cascade,
  source_catalog text not null,
  source_instrument_id text not null,
  series text,
  issue_number text,
  variant text,
  reference_price_usd numeric,
  liquidity_score numeric,
  institutional_tier text,
  inventory_status text not null default 'REGISTERED_NOT_CUSTODY_PROVEN',
  provenance jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (vault_id, source_catalog, source_instrument_id)
);

create index if not exists cbse_vault_equity_registry_lookup_idx
  on public.cbse_vault_equity_registry(vault_id, source_catalog, source_instrument_id);

insert into public.cbse_vault_equity_registry (
  vault_id, source_catalog, source_instrument_id, series, issue_number,
  variant, reference_price_usd, liquidity_score, institutional_tier, provenance
)
select
  v.id,
  'pp_comics',
  p.id,
  p.series,
  p.issue_number,
  coalesce(p.variant, p.edition),
  coalesce(p."9.8", p."9.6", p."9.4", p."9.0", p.raw, p.retail_raw_buy),
  p.liquidity_score,
  p.institutional_tier,
  jsonb_build_object('source_table', 'pp_comics', 'source_row_id', p.id, 'registered_at', now())
from public.cbse_central_vaults v
cross join public.pp_comics p
where v.vault_code = 'CBSE_IMF'
on conflict (vault_id, source_catalog, source_instrument_id) do update set
  series = excluded.series,
  issue_number = excluded.issue_number,
  variant = excluded.variant,
  reference_price_usd = excluded.reference_price_usd,
  liquidity_score = excluded.liquidity_score,
  institutional_tier = excluded.institutional_tier;

create table if not exists public.cbse_firm_vault_policies (
  firm_id text primary key references public.firms(id) on delete cascade,
  vault_id uuid not null references public.cbse_central_vaults(id) on delete cascade,
  target_aum_usd numeric not null,
  comic_allocation_pct numeric not null,
  target_comic_vault_usd numeric not null,
  specialization text,
  desk_bias jsonb not null default '{}'::jsonb,
  asset_class_ratings jsonb not null default '{}'::jsonb,
  model_version text not null default 'ALPHA_VAULT_1',
  provenance jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.cbse_firm_vault_policies (
  firm_id, vault_id, target_aum_usd, comic_allocation_pct,
  target_comic_vault_usd, specialization, desk_bias, asset_class_ratings, provenance
)
select
  f.id,
  v.id,
  coalesce((f.source_profile->>'aum_billions')::numeric, 0) * 1000000000,
  coalesce((f.source_profile->'desk_bias'->>'comics')::numeric, 0),
  coalesce((f.source_profile->>'aum_billions')::numeric, 0) * 1000000000
    * coalesce((f.source_profile->'desk_bias'->>'comics')::numeric, 0) / 100,
  f.source_profile->>'specialization',
  coalesce(f.source_profile->'desk_bias', '{}'::jsonb),
  coalesce(f.source_profile->'asset_class_ratings', '{}'::jsonb),
  jsonb_build_object('source_table', 'firms', 'source_profile', true, 'modeled_at', now())
from public.firms f
cross join public.cbse_central_vaults v
where v.vault_code = 'CBSE_IMF'
on conflict (firm_id) do update set
  target_aum_usd = excluded.target_aum_usd,
  comic_allocation_pct = excluded.comic_allocation_pct,
  target_comic_vault_usd = excluded.target_comic_vault_usd,
  specialization = excluded.specialization,
  desk_bias = excluded.desk_bias,
  asset_class_ratings = excluded.asset_class_ratings,
  updated_at = now();

create table if not exists public.cbse_firm_vault_positions (
  id uuid primary key default gen_random_uuid(),
  vault_id uuid not null references public.cbse_central_vaults(id) on delete cascade,
  firm_id text not null references public.firms(id) on delete cascade,
  vault_equity_id uuid not null references public.cbse_vault_equity_registry(id) on delete cascade,
  custody_bucket text not null check (custody_bucket in ('CLIENT_CUSTODY', 'FIRM_RESERVE', 'MARKET_LIQUIDITY')),
  quantity numeric not null check (quantity > 0),
  reference_price_usd numeric not null check (reference_price_usd > 0),
  modeled_notional_usd numeric generated always as (quantity * reference_price_usd) stored,
  custody_status text not null default 'SIMULATED_MODELED',
  inventory_evidence_status text not null default 'UNVERIFIED',
  allocation_basis text not null default 'FIRM_AUM_SPECIALTY_MODEL',
  provenance jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (firm_id, vault_equity_id, custody_bucket)
);

create index if not exists cbse_firm_vault_positions_firm_idx
  on public.cbse_firm_vault_positions(firm_id, custody_bucket);
create index if not exists cbse_firm_vault_positions_equity_idx
  on public.cbse_firm_vault_positions(vault_equity_id);

-- Allocate each firm's stored comic AUM across the 1,000 most liquid priced
-- vault registrations. No invented issue names or prices are introduced:
-- prices come from pp_comics and every allocation is marked simulated.
with ranked_equities as (
  select r.*, row_number() over (
    order by r.liquidity_score desc nulls last, r.reference_price_usd desc nulls last, r.source_instrument_id
  ) as rn
  from public.cbse_vault_equity_registry r
  where r.reference_price_usd > 0
), buckets as (
  select * from (values
    ('CLIENT_CUSTODY'::text, 0.70::numeric),
    ('FIRM_RESERVE'::text, 0.20::numeric),
    ('MARKET_LIQUIDITY'::text, 0.10::numeric)
  ) as b(custody_bucket, bucket_pct)
)
insert into public.cbse_firm_vault_positions (
  vault_id, firm_id, vault_equity_id, custody_bucket, quantity,
  reference_price_usd, provenance
)
select
  p.vault_id,
  p.firm_id,
  r.id,
  b.custody_bucket,
  (p.target_comic_vault_usd * b.bucket_pct / 1000) / r.reference_price_usd,
  r.reference_price_usd,
  jsonb_build_object(
    'source_tables', jsonb_build_array('firms', 'pp_comics'),
    'firm_aum_usd', p.target_aum_usd,
    'comic_allocation_pct', p.comic_allocation_pct,
    'bucket_pct', b.bucket_pct,
    'model_version', 'ALPHA_VAULT_1',
    'modeled_at', now()
  )
from public.cbse_firm_vault_policies p
join ranked_equities r on r.rn <= 1000
cross join buckets b
on conflict (firm_id, vault_equity_id, custody_bucket) do update set
  quantity = excluded.quantity,
  reference_price_usd = excluded.reference_price_usd,
  provenance = excluded.provenance;

-- Asset classes are sourced from the firms' existing rating JSON, not a
-- guessed list. This makes every firm's good/bad/avoid profile queryable.
create table if not exists public.cbse_asset_classes (
  asset_class_id text primary key,
  source_count integer not null default 0,
  class_status text not null default 'REGISTERED',
  provenance jsonb not null default '{}'::jsonb
);

insert into public.cbse_asset_classes(asset_class_id, source_count, provenance)
select key, count(*)::integer, jsonb_build_object('source_table', 'firms.source_profile.asset_class_ratings')
from public.firms f, lateral jsonb_object_keys(coalesce(f.source_profile->'asset_class_ratings', '{}'::jsonb)) key
group by key
on conflict (asset_class_id) do update set source_count = excluded.source_count;

create table if not exists public.cbse_firm_asset_profiles (
  firm_id text not null references public.firms(id) on delete cascade,
  asset_class_id text not null references public.cbse_asset_classes(asset_class_id) on delete cascade,
  rating text not null,
  rating_rank integer,
  evidence_source text not null default 'firms.source_profile.asset_class_ratings',
  provenance jsonb not null default '{}'::jsonb,
  primary key (firm_id, asset_class_id)
);

insert into public.cbse_firm_asset_profiles(firm_id, asset_class_id, rating, rating_rank, provenance)
select
  f.id,
  x.key,
  x.value,
  case x.value
    when 'ELITE' then 5 when 'STRONG' then 4 when 'PASSABLE' then 3
    when 'WEAK' then 2 when 'AVOID' then 1 else 0 end,
  jsonb_build_object('source_table', 'firms', 'source_profile', true, 'modeled_at', now())
from public.firms f
cross join lateral jsonb_each_text(coalesce(f.source_profile->'asset_class_ratings', '{}'::jsonb)) x
on conflict (firm_id, asset_class_id) do update set
  rating = excluded.rating,
  rating_rank = excluded.rating_rank,
  provenance = excluded.provenance;

alter table public.cbse_central_vaults enable row level security;
alter table public.cbse_vault_equity_registry enable row level security;
alter table public.cbse_firm_vault_policies enable row level security;
alter table public.cbse_firm_vault_positions enable row level security;
alter table public.cbse_asset_classes enable row level security;
alter table public.cbse_firm_asset_profiles enable row level security;

revoke all on public.cbse_central_vaults, public.cbse_vault_equity_registry, public.cbse_firm_vault_policies, public.cbse_firm_vault_positions, public.cbse_asset_classes, public.cbse_firm_asset_profiles from anon, authenticated;
grant select on public.cbse_central_vaults, public.cbse_vault_equity_registry, public.cbse_firm_vault_policies, public.cbse_firm_vault_positions, public.cbse_asset_classes, public.cbse_firm_asset_profiles to anon, authenticated;

create policy "Public can view central vault registry" on public.cbse_central_vaults for select to anon, authenticated using (true);
create policy "Public can view vault equity registry" on public.cbse_vault_equity_registry for select to anon, authenticated using (true);
create policy "Public can view firm vault policies" on public.cbse_firm_vault_policies for select to anon, authenticated using (true);
create policy "Public can view modeled firm vault positions" on public.cbse_firm_vault_positions for select to anon, authenticated using (custody_status = 'SIMULATED_MODELED');
create policy "Public can view asset classes" on public.cbse_asset_classes for select to anon, authenticated using (true);
create policy "Public can view firm asset profiles" on public.cbse_firm_asset_profiles for select to anon, authenticated using (true);
