alter table public.pp_news_stories
  add column if not exists editorial_body text;

comment on column public.pp_news_stories.editorial_body is
  'Original CBSE editorial expansion derived from the attributed source and internal research; source summary remains separate.';

create index if not exists pp_news_stories_editorial_body_idx
  on public.pp_news_stories (id)
  where editorial_body is not null;
