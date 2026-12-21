alter table public.pp_news_stories
  add column if not exists source_text text,
  add column if not exists source_fetched_at timestamptz,
  add column if not exists source_fetch_status text not null default 'pending',
  add column if not exists source_word_count integer not null default 0,
  add column if not exists dossier_status text not null default 'pending',
  add column if not exists dossier_version text,
  add column if not exists dossier_generated_at timestamptz,
  add column if not exists dossier_sources jsonb not null default '[]'::jsonb;

alter table public.pp_news_stories
  drop constraint if exists pp_news_stories_source_fetch_status_check,
  drop constraint if exists pp_news_stories_dossier_status_check;

alter table public.pp_news_stories
  add constraint pp_news_stories_source_fetch_status_check
    check (source_fetch_status in ('pending', 'captured', 'blocked', 'failed', 'unavailable')),
  add constraint pp_news_stories_dossier_status_check
    check (dossier_status in ('pending', 'ready', 'partial', 'failed'));

create index if not exists pp_news_stories_dossier_status_idx
  on public.pp_news_stories (dossier_status, published_at desc)
  where archived_at is null;

create index if not exists pp_news_stories_source_fetch_status_idx
  on public.pp_news_stories (source_fetch_status, published_at desc)
  where archived_at is null;
