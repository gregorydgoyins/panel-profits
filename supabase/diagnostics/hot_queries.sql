-- READ-ONLY. Run each statement SEPARATELY (the SQL Editor only shows the last result of a multi-statement run).

-- A. Full text of the 15 queries that read the most from disk.
select calls, shared_blks_read, left(query, 1500) as query
from pg_stat_statements order by shared_blks_read desc limit 15;

-- B. Existing indexes on the hot tables.
select tablename, indexname, indexdef from pg_indexes
where schemaname = 'public'
  and tablename in ('fandom_issue_pages','cgc_population','pp_comics','ppcf_price_observations','ppcf_gcd_creators',
                    'ppcf_wiki_pages','ppcf_source_links','gcd_candidate_snapshots')
order by tablename, indexname;
