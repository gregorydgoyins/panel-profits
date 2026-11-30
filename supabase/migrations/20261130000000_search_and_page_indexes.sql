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
-- Next biggest readers. Each index matches an exact PostgREST query seen in pg_stat_statements (Nov 30 2026).
-- (cgc_population already had a plain (title, issue_number) index, and pp_comics is a VIEW over pp_series_rows_full,
--  which already has trigram + (pp_series, pp_issue) indexes, so neither needs anything here.)
-- ============================================================================================================

-- ppcf_gcd_creators: WHERE official_name ILIKE $1   (176k + 43k calls). Existing GIN is a tsvector index, unusable for ILIKE.
create index if not exists ppcf_gcd_creators_official_name_trgm_idx
  on public.ppcf_gcd_creators using gin (official_name gin_trgm_ops);

-- ppcf_wiki_pages: WHERE display_title ILIKE $1   (145,719 calls).
create index if not exists ppcf_wiki_pages_display_title_trgm_idx
  on public.ppcf_wiki_pages using gin (display_title gin_trgm_ops);

-- gcd_candidate_snapshots: WHERE series_name ILIKE $1 AND issue_number = $2 ORDER BY gcd_issue_id   (757k calls).
create index if not exists gcd_candidate_snapshots_series_name_trgm_idx
  on public.gcd_candidate_snapshots using gin (series_name gin_trgm_ops);
create index if not exists gcd_candidate_snapshots_issue_idx
  on public.gcd_candidate_snapshots (issue_number, gcd_issue_id);

-- ppcf_price_observations: WHERE amount > $1 AND source_record_id = $2 ORDER BY observed_at DESC LIMIT   (378k calls, 1,039 blocks each).
-- The existing index leads with source_system, which this query does not filter on, so it was unusable.
-- Large build (3.4 GB table): run with a long statement_timeout.
create index if not exists ppcf_price_observations_record_observed_idx
  on public.ppcf_price_observations (source_record_id, observed_at desc nulls last);

analyze public.ppcf_gcd_creators;
analyze public.ppcf_wiki_pages;
analyze public.gcd_candidate_snapshots;
analyze public.ppcf_price_observations;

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
