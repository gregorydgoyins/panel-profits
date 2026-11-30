-- Evidence (pg_stat_statements, Nov 30 2026): ~70% of all disk block reads (4.1 BILLION blocks, 197,864 calls) were one query:
--   fandom_issue_pages ... WHERE page_title IN (...)  /  page_title ILIKE ...
-- The table's primary key is (wiki, page_title). A query on page_title alone cannot use it, so every call scanned the whole table.
-- BIGGEST WIN FIRST: the two fandom_issue_pages indexes below.

create extension if not exists pg_trgm;

create index if not exists fandom_issue_pages_page_title_idx
  on public.fandom_issue_pages (page_title);

create index if not exists fandom_issue_pages_page_title_trgm_idx
  on public.fandom_issue_pages using gin (page_title gin_trgm_ops);

analyze public.fandom_issue_pages;

-- ============================================================================================================
-- Next biggest readers (pg_stat_statements, same evidence). Guarded so an equivalent index under another name is not duplicated.
-- ============================================================================================================

-- cgc_population: lib/comics/census.ts runs  WHERE title IN (...) AND issue_number = ? AND variant ...  ORDER BY total DESC LIMIT 25
-- (176,132 calls, 431M blocks). The only title index is on lower(title), which `title IN (...)` cannot use.
do $$ begin
  if not exists (select 1 from pg_indexes where schemaname='public' and tablename='cgc_population'
                 and indexdef ~* '\(title, issue_number') then
    create index cgc_population_title_issue_plain_idx on public.cgc_population (title, issue_number);
  end if;
end $$;

-- pp_comics: search falls back to ILIKE on series/title after the exact match (lib/comics/queries.ts); ~96,500 blocks per call.
create index if not exists pp_comics_series_trgm_idx on public.pp_comics using gin (series gin_trgm_ops);
create index if not exists pp_comics_title_trgm_idx  on public.pp_comics using gin (title gin_trgm_ops);
do $$ begin
  if not exists (select 1 from pg_indexes where schemaname='public' and tablename='pp_comics'
                 and indexdef ~* '\(series, issue_number') then
    create index pp_comics_series_issue_plain_idx on public.pp_comics (series, issue_number);
  end if;
end $$;

analyze public.cgc_population;
analyze public.pp_comics;

-- Search and wiki-page performance (Nov 2026).
-- Symptom: Data API returned errors on >99% of requests, "canceling statement due to statement timeout", Disk IO budget exhausted.
-- Cause: ILIKE '%…%' search over ppcf_canonical_comics (~3.3M rows) without trigram indexes being usable,
--        plus a per-page read of ppcf_price_observations (~7.8M rows).
-- Idempotent: safe to run more than once. Run when Disk IO budget is not exhausted (index builds read the whole table),
-- and run the statements one at a time if your SQL runner wraps scripts in a transaction.

-- 1. Trigram indexes used by lib/ppcf/queries.ts (series_name / issue_title ILIKE).
create index if not exists ppcf_canonical_series_trgm_idx
  on public.ppcf_canonical_comics using gin (series_name gin_trgm_ops);

create index if not exists ppcf_canonical_issue_title_trgm_idx
  on public.ppcf_canonical_comics using gin (issue_title gin_trgm_ops);

-- 2. Wiki issue page: newest prices for one ppcf_id (ORDER BY observed_at DESC LIMIT 250).
create index if not exists ppcf_price_observations_ppcf_observed_idx
  on public.ppcf_price_observations (ppcf_id, observed_at desc nulls last);

-- 3. Default listing order / status filters.
create index if not exists ppcf_canonical_identity_status_idx
  on public.ppcf_canonical_comics (identity_status, ppcf_id);

-- 4. Refresh planner statistics so the new indexes are chosen.
analyze public.ppcf_canonical_comics;
analyze public.ppcf_price_observations;
analyze public.ppcf_price_summaries;
