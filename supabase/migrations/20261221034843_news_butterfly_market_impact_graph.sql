-- News is a catalyst input, not a fabricated price feed. These tables keep
-- source coverage, target mapping, valuation context, and observed flow
-- separate so a story can move a market only when evidence supports it.

create table if not exists public.cbse_news_catalysts (
  story_id uuid primary key references public.pp_news_stories(id) on delete cascade,
  source_coverage_status text not null check (source_coverage_status in ('FULL_SOURCE_FETCHED', 'SUMMARY_ONLY', 'SOURCE_TEXT_MISSING')),
  source_layer_count integer not null default 0 check (source_layer_count >= 0),
  catalyst_status text not null default 'UNMAPPED' check (catalyst_status in ('UNMAPPED', 'MAPPED', 'VERIFIED')),
  source_fetched_at timestamptz,
  provenance jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.cbse_news_catalysts (story_id, source_coverage_status, source_layer_count, source_fetched_at, provenance)
select
  s.id,
  case
    when s.source_text is not null and length(trim(s.source_text)) > 0 then 'FULL_SOURCE_FETCHED'
    when s.summary is not null and length(trim(s.summary)) > 0 then 'SUMMARY_ONLY'
    else 'SOURCE_TEXT_MISSING'
  end,
  case when jsonb_typeof(s.dossier_sources) = 'array' then jsonb_array_length(s.dossier_sources) else 0 end,
  s.source_fetched_at,
  jsonb_build_object('source_table', 'pp_news_stories', 'source_url', s.source_url, 'ingested_at', s.ingested_at)
from public.pp_news_stories s
on conflict (story_id) do update set
  source_coverage_status = excluded.source_coverage_status,
  source_layer_count = excluded.source_layer_count,
  source_fetched_at = excluded.source_fetched_at,
  provenance = excluded.provenance,
  updated_at = now();

create table if not exists public.cbse_news_market_impact_edges (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.cbse_news_catalysts(story_id) on delete cascade,
  target_type text not null check (target_type in ('EQUITY', 'ASSET', 'FIRM', 'CLIENT_SEGMENT', 'BROKER_FLOW')),
  target_id text not null,
  relation text not null check (relation in ('DIRECT', 'SUPPLY_CHAIN', 'NARRATIVE', 'LIQUIDITY', 'SENTIMENT')),
  impact_direction text check (impact_direction in ('POSITIVE', 'NEGATIVE', 'MIXED', 'UNMEASURED')),
  evidence_status text not null default 'UNMEASURED' check (evidence_status in ('UNMEASURED', 'INFERRED', 'VERIFIED')),
  evidence_source text,
  intrinsic_value_usd numeric,
  time_value_usd numeric,
  volatility_score numeric,
  volatility_regime text,
  broker_flow_pressure numeric,
  client_flow_pressure numeric,
  observed_price_change_pct numeric,
  observed_at timestamptz,
  provenance jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (story_id, target_type, target_id, relation)
);

create index if not exists cbse_news_market_impact_edges_story_idx
  on public.cbse_news_market_impact_edges(story_id);
create index if not exists cbse_news_market_impact_edges_target_idx
  on public.cbse_news_market_impact_edges(target_type, target_id);

create table if not exists public.cbse_butterfly_events (
  id uuid primary key default gen_random_uuid(),
  catalyst_id uuid not null references public.cbse_news_catalysts(story_id) on delete cascade,
  predecessor_id uuid references public.cbse_butterfly_events(id) on delete set null,
  node_type text not null check (node_type in ('NEWS', 'EQUITY', 'ASSET', 'FIRM', 'BROKER', 'CLIENT_SEGMENT', 'ORDER_BOOK')),
  node_id text not null,
  path_depth integer not null default 0 check (path_depth >= 0),
  mechanism text not null,
  state text not null default 'UNMEASURED' check (state in ('UNMEASURED', 'PROJECTED', 'OBSERVED', 'VERIFIED')),
  source_refs jsonb not null default '[]'::jsonb,
  observed_at timestamptz,
  provenance jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists cbse_butterfly_events_catalyst_idx
  on public.cbse_butterfly_events(catalyst_id, path_depth);

alter table public.cbse_news_catalysts enable row level security;
alter table public.cbse_news_market_impact_edges enable row level security;
alter table public.cbse_butterfly_events enable row level security;
revoke all on public.cbse_news_catalysts, public.cbse_news_market_impact_edges, public.cbse_butterfly_events from anon, authenticated;
grant select on public.cbse_news_catalysts, public.cbse_news_market_impact_edges, public.cbse_butterfly_events to anon, authenticated;
create policy "Public can view news catalyst coverage" on public.cbse_news_catalysts for select to anon, authenticated using (true);
create policy "Public can view verified market impact edges" on public.cbse_news_market_impact_edges for select to anon, authenticated using (evidence_status in ('INFERRED', 'VERIFIED'));
create policy "Public can view observed butterfly events" on public.cbse_butterfly_events for select to anon, authenticated using (state in ('OBSERVED', 'VERIFIED'));
