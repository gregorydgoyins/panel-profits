-- READ-ONLY. Paste into the Supabase SQL Editor (project vbcmjmakluyjnsmisoth) and send me the three result tables.

-- 1. Which of the needed indexes exist?
select indexname, indexdef from pg_indexes
where schemaname = 'public' and tablename in ('ppcf_canonical_comics','ppcf_price_observations','ppcf_price_summaries')
order by tablename, indexname;

-- 2. Biggest tables (disk IO suspects).
select relname, pg_size_pretty(pg_total_relation_size(oid)) as total, reltuples::bigint as est_rows
from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r','m')
order by pg_total_relation_size(oid) desc limit 15;

-- 3. Top queries by blocks read from disk (needs pg_stat_statements; Supabase has it on by default).
select left(query, 140) as query, calls, shared_blks_read, round(total_exec_time::numeric) as total_ms
from pg_stat_statements order by shared_blks_read desc limit 15;
