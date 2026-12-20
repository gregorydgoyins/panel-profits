-- Public homepage rails are read-only market/news surfaces. Keep all writes
-- protected while allowing anonymous visitors to load the public dashboard.
grant select on table
  public.ce70_equity_universe,
  public.ce70_index_definitions,
  public.pp_news_stories,
  public.recovered_index_contracts,
  public.pp_series_rows_full
to anon;

grant select on table public.pp_comics to anon;

drop policy if exists "public_market_read" on public.ce70_equity_universe;
create policy "public_market_read" on public.ce70_equity_universe
  for select to anon using (true);

drop policy if exists "public_market_read" on public.ce70_index_definitions;
create policy "public_market_read" on public.ce70_index_definitions
  for select to anon using (true);

drop policy if exists "public_market_read" on public.pp_news_stories;
create policy "public_market_read" on public.pp_news_stories
  for select to anon using (true);

drop policy if exists "public_market_read" on public.recovered_index_contracts;
create policy "public_market_read" on public.recovered_index_contracts
  for select to anon using (true);

drop policy if exists "public_market_read" on public.pp_series_rows_full;
create policy "public_market_read" on public.pp_series_rows_full
  for select to anon using (true);
