-- Batch queue for issue-level research. This is deliberately separate from the
-- census and print-run tables: a queued issue has not been assigned a percentage.
create table if not exists public.comic_research_queue (
  catalog_id text primary key,
  title text not null,
  issue_number text not null,
  publication_year integer,
  edition text,
  cgc_total integer not null default 0,
  cgc_98 integer not null default 0,
  priority integer not null default 40 check (priority between 0 and 100),
  status text not null default 'QUEUED' check (status in ('QUEUED','RESEARCHING','REVIEWED','VERIFIED','BLOCKED')),
  next_action text not null,
  source_group_count integer not null default 0,
  evidence_count integer not null default 0,
  last_checked_at timestamptz,
  reviewer_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists comic_research_queue_priority_idx
  on public.comic_research_queue(status, priority desc, cgc_total desc);

alter table public.comic_research_queue enable row level security;
drop policy if exists "public read comic research queue" on public.comic_research_queue;
create policy "public read comic research queue"
  on public.comic_research_queue for select to anon, authenticated using (true);

with matched as (
  select distinct on (p.id)
    p.id::text as catalog_id,
    coalesce(nullif(p.series,''), p.title) as title,
    p.issue_number,
    p.publication_year,
    coalesce(p.edition, case when p.variant_type is null then 'direct' else 'variant' end) as edition,
    greatest(coalesce(cp.total,0),0) as cgc_total,
    greatest(coalesce((cp.pop->>'9_8')::integer,0),0) as cgc_98,
    case
      when coalesce(p.pp_grade_9_8_price,0) >= 1000 then 100
      when coalesce(cp.total,0) >= 100 then 70
      else 40
    end as priority
  from public.pp_comics p
  join public.cgc_population cp
    on lower(trim(cp.title)) = lower(trim(p.series))
   and cp.issue_number = p.issue_number
   and cp.year = p.publication_year
   and cp.variant is null
  where coalesce(cp.total,0) > 0
  order by p.id, cp.total desc
), enriched as (
  select
    m.*,
    coalesce(ev.evidence_count,0)::integer as evidence_count,
    coalesce(ev.source_group_count,0)::integer as source_group_count,
    case
      when coalesce(ev.source_group_count,0) >= 2 then 'REVIEW_SOURCE_EVIDENCE'
      when coalesce(ev.evidence_count,0) > 0 then 'ADD_INDEPENDENT_SOURCE'
      else 'RESEARCH_PRINT_RUN_AND_EDITION_SPLIT'
    end as next_action
  from matched m
  left join lateral (
    select count(*)::integer as evidence_count,
      count(distinct source_kind)::integer as source_group_count
    from public.comic_research_evidence e
    where e.catalog_id = m.catalog_id
  ) ev on true
)
insert into public.comic_research_queue (
  catalog_id,title,issue_number,publication_year,edition,cgc_total,cgc_98,
  priority,next_action,source_group_count,evidence_count
)
select catalog_id,title,issue_number,publication_year,edition,cgc_total,cgc_98,
  priority,next_action,source_group_count,evidence_count
from enriched
on conflict (catalog_id) do update set
  title=excluded.title,
  issue_number=excluded.issue_number,
  publication_year=excluded.publication_year,
  edition=excluded.edition,
  cgc_total=excluded.cgc_total,
  cgc_98=excluded.cgc_98,
  priority=greatest(public.comic_research_queue.priority, excluded.priority),
  next_action=excluded.next_action,
  source_group_count=excluded.source_group_count,
  evidence_count=excluded.evidence_count,
  updated_at=now();
