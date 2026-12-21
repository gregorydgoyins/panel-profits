-- Small cross-era cohort used to validate the research method before broad rollout.
-- It is intentionally a workflow table, not a valuation table.
create table if not exists public.comic_research_validation_cohort (
  id uuid primary key default gen_random_uuid(),
  era text not null check (era in ('Platinum','Golden','Atomic','Silver','Bronze','Copper','Modern','Independent','Post-Modern')),
  catalog_id text not null references public.comic_research_queue(catalog_id),
  census_status text not null default 'MEASURED' check (census_status in ('MEASURED','MISSING','CONFLICT')),
  print_run_status text not null default 'UNREVIEWED' check (print_run_status in ('UNREVIEWED','DOCUMENTED','MODELED','EXACT','CONFLICT','UNRESOLVED')),
  edition_status text not null default 'UNREVIEWED' check (edition_status in ('UNREVIEWED','DOCUMENTED','MODELED','VERIFIED','CONFLICT','NOT_APPLICABLE')),
  survival_status text not null default 'UNREVIEWED' check (survival_status in ('UNREVIEWED','MODELED','VERIFIED','UNRESOLVED')),
  sample_status text not null default 'QUEUED' check (sample_status in ('QUEUED','RESEARCHING','REVIEWED','VERIFIED','BLOCKED')),
  method_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (era, catalog_id)
);

create index if not exists comic_research_validation_cohort_era_idx
  on public.comic_research_validation_cohort(era, sample_status);

alter table public.comic_research_validation_cohort enable row level security;
drop policy if exists "public read era validation cohort" on public.comic_research_validation_cohort;
create policy "public read era validation cohort"
  on public.comic_research_validation_cohort for select to anon, authenticated using (true);
grant select on public.comic_research_validation_cohort to anon, authenticated;

with eras as (
  select q.*,
    case
      when publication_year <= 1937 then 'Platinum'
      when publication_year <= 1945 then 'Golden'
      when publication_year <= 1955 then 'Atomic'
      when publication_year <= 1969 then 'Silver'
      when publication_year <= 1983 then 'Bronze'
      when publication_year <= 1991 then 'Copper'
      when publication_year <= 2003 then 'Modern'
      when publication_year <= 2016 then 'Independent'
      else 'Post-Modern'
    end as era
  from public.comic_research_queue q
  where publication_year is not null
), ranked as (
  select *, row_number() over (partition by era order by priority desc, cgc_total desc, cgc_98 desc, catalog_id) as rn
  from eras
)
insert into public.comic_research_validation_cohort (era,catalog_id,method_notes)
select era,catalog_id,
  'Cross-era validation sample. Prove measured CGC, source-backed print-run method, edition treatment, and survival model before broad rollout.'
from ranked
where rn <= 3
on conflict (era,catalog_id) do update set updated_at=now();
