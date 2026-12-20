-- Player-owned Arnveld desk state. The client book references existing Arnveld
-- client identities; it does not modify shared firm/client records.
create table if not exists public.player_client_book (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references auth.users(id) on delete cascade,
  firm_id text not null references public.firms(id),
  client_id text not null,
  coverage_role text not null default 'senior_desk_analyst',
  priority integer not null default 3 check (priority between 1 and 5),
  mandate text not null,
  review_cadence text not null default 'monthly',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (player_id, firm_id, client_id)
);

create index if not exists player_client_book_player_idx
  on public.player_client_book(player_id, priority, client_id);

alter table public.player_client_book enable row level security;
revoke all on public.player_client_book from anon;
grant select on public.player_client_book to authenticated;

drop policy if exists "Players can view own client book" on public.player_client_book;
create policy "Players can view own client book"
  on public.player_client_book for select to authenticated
  using (player_id = (select auth.uid()));

do $$
declare
  v_player uuid;
begin
  select id into v_player
  from auth.users
  where lower(email) = lower('gregorydgoyins@gmail.com')
  limit 1;

  if v_player is null then
    raise notice 'Primary player account not found; skipping Arnveld seed';
    return;
  end if;

  insert into public.player_careers (
    player_id, career_status, firm_id, firm_person_id, career_level,
    career_title, role, desk_type, specialization, base_salary_usd,
    commission_rate, cash_usd, visible_reputation, shadow_reputation,
    trust, karma, total_deals, wins, losses, pnl, game_tick
  ) values (
    v_player, 'EMPLOYED', 'arnveld', 'arnveld_broker_1_everett_kensington', 3,
    'Senior Desk Analyst', 'Senior Desk Analyst',
    'Arnveld Institutional Comic Equity Desk',
    'Golden Age keys, cross-era scarcity, and collector portfolio construction',
    185000, 0.015, 250000, 72, 18, 68, 12, 0, 0, 0, 0, 0
  )
  on conflict (player_id) do update set
    career_status = excluded.career_status,
    firm_id = excluded.firm_id,
    firm_person_id = excluded.firm_person_id,
    career_level = excluded.career_level,
    career_title = excluded.career_title,
    role = excluded.role,
    desk_type = excluded.desk_type,
    specialization = excluded.specialization,
    base_salary_usd = excluded.base_salary_usd,
    commission_rate = excluded.commission_rate,
    cash_usd = excluded.cash_usd,
    visible_reputation = excluded.visible_reputation,
    shadow_reputation = excluded.shadow_reputation,
    trust = excluded.trust,
    karma = excluded.karma,
    updated_at = now();

  insert into public.player_holdings (player_id, instrument_id, quantity, grade, acquired_at)
  values
    (v_player, 'PPCF-0001724820', 1, 'CGC 9.6', now() - interval '420 days'),
    (v_player, 'PPCF-0000595705', 1, 'CGC 9.4', now() - interval '330 days'),
    (v_player, 'PPCF-0000252848', 1, 'CGC 9.8', now() - interval '240 days'),
    (v_player, 'PPCF-0000595721', 1, 'CGC 9.6', now() - interval '180 days'),
    (v_player, 'PPCF-0002852025', 2, 'Raw', now() - interval '90 days')
  on conflict do nothing;

  insert into public.player_client_book (
    player_id, firm_id, client_id, coverage_role, priority,
    mandate, review_cadence, notes
  ) values
    (v_player, 'arnveld', 'ARN_CLIENT_00001', 'senior_desk_analyst', 1,
      'Foundational keys and museum-grade scarcity; protect downside through provenance.', 'weekly',
      'Anchor relationship; prioritize verified provenance and liquidity windows.'),
    (v_player, 'arnveld', 'ARN_CLIENT_00002', 'senior_desk_analyst', 2,
      'Balanced Marvel/DC key-issue basket with disciplined grade and float selection.', 'biweekly',
      'Watch concentration and avoid duplicate character exposure.'),
    (v_player, 'arnveld', 'ARN_CLIENT_00003', 'senior_desk_analyst', 3,
      'Modern velocity sleeve paired with a small allocation to durable legacy keys.', 'monthly',
      'Track turnover, news pressure, and the cost of liquidity.'),
    (v_player, 'arnveld', 'ARN_CLIENT_00004', 'senior_desk_analyst', 4,
      'Independent and cross-publisher diversification with strict evidence gates.', 'monthly',
      'No unverified price stories; escalate missing provenance.'),
    (v_player, 'arnveld', 'ARN_CLIENT_00005', 'senior_desk_analyst', 5,
      'Opportunistic special situations: variants, printings, and mispriced certified issues.', 'quarterly',
      'Small risk budget; require a clear catalyst and exit condition.')
  on conflict (player_id, firm_id, client_id) do update set
    coverage_role = excluded.coverage_role,
    priority = excluded.priority,
    mandate = excluded.mandate,
    review_cadence = excluded.review_cadence,
    notes = excluded.notes,
    updated_at = now();
end $$;
