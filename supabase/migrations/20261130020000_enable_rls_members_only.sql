-- Members-only data: enable RLS on every table that had it off, and take the anon role away from catalog tables/views.
-- The app reads these through the service key (bypasses RLS) or a signed-in session (authenticated policy below).
-- Applied after the code stopped using the anon key for these tables. Idempotent.

alter table public.gcd_candidate_snapshots enable row level security;
drop policy if exists members_read on public.gcd_candidate_snapshots;
create policy members_read on public.gcd_candidate_snapshots for select to authenticated using (true);
revoke all on table public.gcd_candidate_snapshots from anon;

alter table public.gpa_comic_matches enable row level security;
drop policy if exists members_read on public.gpa_comic_matches;
create policy members_read on public.gpa_comic_matches for select to authenticated using (true);
revoke all on table public.gpa_comic_matches from anon;

alter table public.issue_story_summaries enable row level security;
drop policy if exists members_read on public.issue_story_summaries;
create policy members_read on public.issue_story_summaries for select to authenticated using (true);
revoke all on table public.issue_story_summaries from anon;

alter table public.pp_character_footprint_era enable row level security;
drop policy if exists members_read on public.pp_character_footprint_era;
create policy members_read on public.pp_character_footprint_era for select to authenticated using (true);
revoke all on table public.pp_character_footprint_era from anon;

alter table public.pp_character_footprint_top enable row level security;
drop policy if exists members_read on public.pp_character_footprint_top;
create policy members_read on public.pp_character_footprint_top for select to authenticated using (true);
revoke all on table public.pp_character_footprint_top from anon;

alter table public.pp_price_stage enable row level security;
drop policy if exists members_read on public.pp_price_stage;
create policy members_read on public.pp_price_stage for select to authenticated using (true);
revoke all on table public.pp_price_stage from anon;

alter table public.pp_source_reconciliation_runs enable row level security;
drop policy if exists members_read on public.pp_source_reconciliation_runs;
create policy members_read on public.pp_source_reconciliation_runs for select to authenticated using (true);
revoke all on table public.pp_source_reconciliation_runs from anon;

alter table public.ppcf_canonical_comics enable row level security;
drop policy if exists members_read on public.ppcf_canonical_comics;
create policy members_read on public.ppcf_canonical_comics for select to authenticated using (true);
revoke all on table public.ppcf_canonical_comics from anon;

alter table public.ppcf_creator_links enable row level security;
drop policy if exists members_read on public.ppcf_creator_links;
create policy members_read on public.ppcf_creator_links for select to authenticated using (true);
revoke all on table public.ppcf_creator_links from anon;

alter table public.ppcf_gcd_series enable row level security;
drop policy if exists members_read on public.ppcf_gcd_series;
create policy members_read on public.ppcf_gcd_series for select to authenticated using (true);
revoke all on table public.ppcf_gcd_series from anon;

alter table public.ppcf_gcd_stories enable row level security;
drop policy if exists members_read on public.ppcf_gcd_stories;
create policy members_read on public.ppcf_gcd_stories for select to authenticated using (true);
revoke all on table public.ppcf_gcd_stories from anon;

alter table public.ppcf_price_observations enable row level security;
drop policy if exists members_read on public.ppcf_price_observations;
create policy members_read on public.ppcf_price_observations for select to authenticated using (true);
revoke all on table public.ppcf_price_observations from anon;

alter table public.ppcf_price_summaries enable row level security;
drop policy if exists members_read on public.ppcf_price_summaries;
create policy members_read on public.ppcf_price_summaries for select to authenticated using (true);
revoke all on table public.ppcf_price_summaries from anon;

alter table public.ppcf_source_links enable row level security;
drop policy if exists members_read on public.ppcf_source_links;
create policy members_read on public.ppcf_source_links for select to authenticated using (true);
revoke all on table public.ppcf_source_links from anon;

alter table public.ppcf_story_links enable row level security;
drop policy if exists members_read on public.ppcf_story_links;
create policy members_read on public.ppcf_story_links for select to authenticated using (true);
revoke all on table public.ppcf_story_links from anon;

alter table public.rail_books enable row level security;
drop policy if exists members_read on public.rail_books;
create policy members_read on public.rail_books for select to authenticated using (true);
revoke all on table public.rail_books from anon;

alter table public.verified_equities enable row level security;
drop policy if exists members_read on public.verified_equities;
create policy members_read on public.verified_equities for select to authenticated using (true);
revoke all on table public.verified_equities from anon;

revoke select on public.news_articles from anon;
grant select on public.news_articles to authenticated;

revoke select on public.pp_character_equity_v2 from anon;
grant select on public.pp_character_equity_v2 to authenticated;

revoke select on public.pp_character_first_book from anon;
grant select on public.pp_character_first_book to authenticated;

revoke select on public.pp_character_individuals from anon;
grant select on public.pp_character_individuals to authenticated;

revoke select on public.pp_character_roster from anon;
grant select on public.pp_character_roster to authenticated;

revoke select on public.pp_comics from anon;
grant select on public.pp_comics to authenticated;

revoke select on public.pp_universe_census_v2 from anon;
grant select on public.pp_universe_census_v2 to authenticated;
