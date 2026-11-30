-- Close the last 12 catalog tables to the public key: members (signed-in) and the server key only.
-- The public key is visible in every browser, so anything it can read is public no matter what the website does.

do $$ declare r record; begin for r in select policyname from pg_policies where schemaname='public' and tablename='ce70_equity_universe' and cmd in ('SELECT','ALL') and (roles::text ~ 'anon|public') loop execute format('drop policy %I on public.ce70_equity_universe', r.policyname); end loop; end $$;
drop policy if exists members_read on public.ce70_equity_universe;
create policy members_read on public.ce70_equity_universe for select to authenticated using (true);
revoke all on table public.ce70_equity_universe from anon;

do $$ declare r record; begin for r in select policyname from pg_policies where schemaname='public' and tablename='ce70_index_definitions' and cmd in ('SELECT','ALL') and (roles::text ~ 'anon|public') loop execute format('drop policy %I on public.ce70_index_definitions', r.policyname); end loop; end $$;
drop policy if exists members_read on public.ce70_index_definitions;
create policy members_read on public.ce70_index_definitions for select to authenticated using (true);
revoke all on table public.ce70_index_definitions from anon;

do $$ declare r record; begin for r in select policyname from pg_policies where schemaname='public' and tablename='fandom_pp_match' and cmd in ('SELECT','ALL') and (roles::text ~ 'anon|public') loop execute format('drop policy %I on public.fandom_pp_match', r.policyname); end loop; end $$;
drop policy if exists members_read on public.fandom_pp_match;
create policy members_read on public.fandom_pp_match for select to authenticated using (true);
revoke all on table public.fandom_pp_match from anon;

do $$ declare r record; begin for r in select policyname from pg_policies where schemaname='public' and tablename='pp_news_stories' and cmd in ('SELECT','ALL') and (roles::text ~ 'anon|public') loop execute format('drop policy %I on public.pp_news_stories', r.policyname); end loop; end $$;
drop policy if exists members_read on public.pp_news_stories;
create policy members_read on public.pp_news_stories for select to authenticated using (true);
revoke all on table public.pp_news_stories from anon;

do $$ declare r record; begin for r in select policyname from pg_policies where schemaname='public' and tablename='pp_series_rows_full' and cmd in ('SELECT','ALL') and (roles::text ~ 'anon|public') loop execute format('drop policy %I on public.pp_series_rows_full', r.policyname); end loop; end $$;
drop policy if exists members_read on public.pp_series_rows_full;
create policy members_read on public.pp_series_rows_full for select to authenticated using (true);
revoke all on table public.pp_series_rows_full from anon;

do $$ declare r record; begin for r in select policyname from pg_policies where schemaname='public' and tablename='pp_video_reels' and cmd in ('SELECT','ALL') and (roles::text ~ 'anon|public') loop execute format('drop policy %I on public.pp_video_reels', r.policyname); end loop; end $$;
drop policy if exists members_read on public.pp_video_reels;
create policy members_read on public.pp_video_reels for select to authenticated using (true);
revoke all on table public.pp_video_reels from anon;

do $$ declare r record; begin for r in select policyname from pg_policies where schemaname='public' and tablename='ppcf_wiki_pages' and cmd in ('SELECT','ALL') and (roles::text ~ 'anon|public') loop execute format('drop policy %I on public.ppcf_wiki_pages', r.policyname); end loop; end $$;
drop policy if exists members_read on public.ppcf_wiki_pages;
create policy members_read on public.ppcf_wiki_pages for select to authenticated using (true);
revoke all on table public.ppcf_wiki_pages from anon;

do $$ declare r record; begin for r in select policyname from pg_policies where schemaname='public' and tablename='recovered_index_constituents' and cmd in ('SELECT','ALL') and (roles::text ~ 'anon|public') loop execute format('drop policy %I on public.recovered_index_constituents', r.policyname); end loop; end $$;
drop policy if exists members_read on public.recovered_index_constituents;
create policy members_read on public.recovered_index_constituents for select to authenticated using (true);
revoke all on table public.recovered_index_constituents from anon;

do $$ declare r record; begin for r in select policyname from pg_policies where schemaname='public' and tablename='recovered_index_contracts' and cmd in ('SELECT','ALL') and (roles::text ~ 'anon|public') loop execute format('drop policy %I on public.recovered_index_contracts', r.policyname); end loop; end $$;
drop policy if exists members_read on public.recovered_index_contracts;
create policy members_read on public.recovered_index_contracts for select to authenticated using (true);
revoke all on table public.recovered_index_contracts from anon;

do $$ declare r record; begin for r in select policyname from pg_policies where schemaname='public' and tablename='recovered_index_observations' and cmd in ('SELECT','ALL') and (roles::text ~ 'anon|public') loop execute format('drop policy %I on public.recovered_index_observations', r.policyname); end loop; end $$;
drop policy if exists members_read on public.recovered_index_observations;
create policy members_read on public.recovered_index_observations for select to authenticated using (true);
revoke all on table public.recovered_index_observations from anon;

do $$ declare r record; begin for r in select policyname from pg_policies where schemaname='public' and tablename='recovered_index_rebalances' and cmd in ('SELECT','ALL') and (roles::text ~ 'anon|public') loop execute format('drop policy %I on public.recovered_index_rebalances', r.policyname); end loop; end $$;
drop policy if exists members_read on public.recovered_index_rebalances;
create policy members_read on public.recovered_index_rebalances for select to authenticated using (true);
revoke all on table public.recovered_index_rebalances from anon;

do $$ declare r record; begin for r in select policyname from pg_policies where schemaname='public' and tablename='recovered_index_scenario_evidence' and cmd in ('SELECT','ALL') and (roles::text ~ 'anon|public') loop execute format('drop policy %I on public.recovered_index_scenario_evidence', r.policyname); end loop; end $$;
drop policy if exists members_read on public.recovered_index_scenario_evidence;
create policy members_read on public.recovered_index_scenario_evidence for select to authenticated using (true);
revoke all on table public.recovered_index_scenario_evidence from anon;
