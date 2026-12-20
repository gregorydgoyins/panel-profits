-- Replace the initial placeholder rows with a granular, catalog-linked desk book.
-- All values below are simulated game state for the primary player account.

alter table public.player_holdings
  add column if not exists entry_price_usd numeric,
  add column if not exists entry_fee_usd numeric not null default 0,
  add column if not exists price_pp_id text,
  add column if not exists price_snapshot_date date,
  add column if not exists price_source text not null default 'Panel Profits Price History';

alter table public.player_client_book
  add column if not exists mandate_limit_usd numeric,
  add column if not exists commission_rate numeric not null default 0.015,
  add column if not exists calls_completed integer not null default 0,
  add column if not exists trades_completed integer not null default 0,
  add column if not exists commission_earned_usd numeric not null default 0,
  add column if not exists last_contact_at timestamptz,
  add column if not exists next_review_at timestamptz;

create table if not exists public.player_trade_ledger (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references auth.users(id) on delete cascade,
  client_id text,
  instrument_id text not null references public.ppcf_canonical_comics(ppcf_id),
  side text not null check (side in ('BUY', 'SELL')),
  quantity numeric not null check (quantity > 0),
  execution_price_usd numeric not null check (execution_price_usd >= 0),
  gross_notional_usd numeric generated always as (quantity * execution_price_usd) stored,
  commission_rate numeric not null default 0.015 check (commission_rate >= 0 and commission_rate <= 1),
  commission_usd numeric generated always as (quantity * execution_price_usd * commission_rate) stored,
  venue text not null default 'Arnveld bilateral desk',
  executed_at timestamptz not null default now(),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists player_trade_ledger_player_time_idx
  on public.player_trade_ledger (player_id, executed_at desc);

alter table public.player_trade_ledger enable row level security;
revoke all on public.player_trade_ledger from anon;
grant select on public.player_trade_ledger to authenticated;
drop policy if exists "Players can view own trade ledger" on public.player_trade_ledger;
create policy "Players can view own trade ledger"
  on public.player_trade_ledger for select to authenticated
  using (player_id = (select auth.uid()));

create table if not exists public.player_client_activity (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references auth.users(id) on delete cascade,
  client_id text not null,
  activity_type text not null check (activity_type in ('CLIENT_CALL', 'CLIENT_MEETING', 'TRADE_REVIEW', 'MANDATE_UPDATE')),
  subject text not null,
  duration_minutes integer check (duration_minutes is null or duration_minutes > 0),
  outcome text,
  next_action_at timestamptz,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists player_client_activity_player_time_idx
  on public.player_client_activity (player_id, occurred_at desc);

alter table public.player_client_activity enable row level security;
revoke all on public.player_client_activity from anon;
grant select on public.player_client_activity to authenticated;
drop policy if exists "Players can view own client activity" on public.player_client_activity;
create policy "Players can view own client activity"
  on public.player_client_activity for select to authenticated
  using (player_id = (select auth.uid()));

do $$
declare
  v_player uuid;
begin
  select id into v_player from auth.users where lower(email) = lower('gregorydgoyins@gmail.com') limit 1;
  if v_player is null then
    raise exception 'Primary player account not found';
  end if;

  -- The desk has $259,000 total AUM: $254,629.17 in marked positions and $4,370.83 cash.
  update public.player_careers
  set cash_usd = 4370.83,
      pnl = 20929.17,
      total_deals = 8,
      updated_at = now()
  where player_id = v_player;

  delete from public.player_holdings where player_id = v_player;
  insert into public.player_holdings
    (player_id, instrument_id, quantity, grade, acquired_at, entry_price_usd, entry_fee_usd, price_pp_id, price_snapshot_date, price_source)
  values
    (v_player, 'PPCF-0000032263', 1, 'CGC 9.8', now() - interval '420 days', 52000.00, 780.00, '3295819', date '2026-11-15', 'Panel Profits Price History · PP 3295819'),
    (v_player, 'PPCF-0000009384', 1, 'CGC 9.8', now() - interval '390 days', 50000.00, 750.00, '2313617', date '2026-11-15', 'Panel Profits Price History · PP 2313617'),
    (v_player, 'PPCF-0001258343', 1, 'CGC 9.6', now() - interval '360 days', 46000.00, 690.00, '2390599', date '2026-11-15', 'Panel Profits Price History · PP 2390599'),
    (v_player, 'PPCF-0000010273', 1, 'CGC 9.6', now() - interval '330 days', 25000.00, 375.00, '2388195', date '2026-11-15', 'Panel Profits Price History · PP 2388195'),
    (v_player, 'PPCF-0001259305', 1, 'CGC 9.6', now() - interval '300 days', 24000.00, 360.00, '2387499', date '2026-11-15', 'Panel Profits Price History · PP 2387499'),
    (v_player, 'PPCF-0001259260', 1, 'CGC 9.6', now() - interval '270 days', 19500.00, 292.50, '2362963', date '2026-11-15', 'Panel Profits Price History · PP 2362963'),
    (v_player, 'PPCF-0001259331', 1, 'CGC 9.4', now() - interval '240 days', 6200.00, 93.00, '2387500', date '2026-11-15', 'Panel Profits Price History · PP 2387500'),
    (v_player, 'PPCF-0000010440', 1, 'CGC 9.4', now() - interval '210 days', 11000.00, 165.00, '2315862', date '2026-11-15', 'Panel Profits Price History · PP 2315862');

  delete from public.player_trade_ledger where player_id = v_player;
  insert into public.player_trade_ledger
    (player_id, client_id, instrument_id, side, quantity, execution_price_usd, commission_rate, venue, executed_at, notes)
  values
    (v_player, 'ARN_CLIENT_00001', 'PPCF-0000032263', 'BUY', 1, 52000.00, 0.015, 'Arnveld bilateral desk', now() - interval '420 days', 'Single-copy graded key acquisition; provenance verified.'),
    (v_player, 'ARN_CLIENT_00001', 'PPCF-0000009384', 'BUY', 1, 50000.00, 0.015, 'Arnveld bilateral desk', now() - interval '390 days', 'Single-copy graded key acquisition; liquidity window reserved.'),
    (v_player, 'ARN_CLIENT_00002', 'PPCF-0001258343', 'BUY', 1, 46000.00, 0.015, 'Arnveld bilateral desk', now() - interval '360 days', 'Grade-specific Marvel/DC sleeve allocation.'),
    (v_player, 'ARN_CLIENT_00002', 'PPCF-0000010273', 'BUY', 1, 25000.00, 0.015, 'Arnveld bilateral desk', now() - interval '330 days', 'Disciplined float selection; no duplicate exposure.'),
    (v_player, 'ARN_CLIENT_00003', 'PPCF-0001259305', 'BUY', 1, 24000.00, 0.015, 'Arnveld bilateral desk', now() - interval '300 days', 'Legacy sleeve paired with modern turnover mandate.'),
    (v_player, 'ARN_CLIENT_00003', 'PPCF-0001259260', 'BUY', 1, 19500.00, 0.015, 'Arnveld bilateral desk', now() - interval '270 days', 'Legacy anchor with documented market evidence.'),
    (v_player, 'ARN_CLIENT_00004', 'PPCF-0001259331', 'BUY', 1, 6200.00, 0.015, 'Arnveld bilateral desk', now() - interval '240 days', 'Cross-publisher diversification sleeve.'),
    (v_player, 'ARN_CLIENT_00005', 'PPCF-0000010440', 'BUY', 1, 11000.00, 0.015, 'Arnveld bilateral desk', now() - interval '210 days', 'Certified issue special situation with defined exit review.');

  delete from public.player_client_activity where player_id = v_player;
  insert into public.player_client_activity
    (player_id, client_id, activity_type, subject, duration_minutes, outcome, next_action_at, occurred_at)
  values
    (v_player, 'ARN_CLIENT_00001', 'CLIENT_CALL', 'Quarterly provenance and liquidity review', 34, 'Approved two single-copy key acquisitions; requested provenance packet.', now() + interval '7 days', now() - interval '5 days'),
    (v_player, 'ARN_CLIENT_00002', 'CLIENT_CALL', 'Marvel/DC concentration review', 28, 'Approved balanced key sleeve; no duplicate character exposure.', now() + interval '14 days', now() - interval '10 days'),
    (v_player, 'ARN_CLIENT_00003', 'TRADE_REVIEW', 'Modern velocity sleeve review', 22, 'Retained legacy anchors and set turnover watch.', now() + interval '30 days', now() - interval '18 days'),
    (v_player, 'ARN_CLIENT_00004', 'CLIENT_MEETING', 'Independent publisher diversification', 41, 'Required evidence gate on every new cross-publisher position.', now() + interval '30 days', now() - interval '25 days'),
    (v_player, 'ARN_CLIENT_00005', 'CLIENT_CALL', 'Special situations exit planning', 19, 'Set catalyst and exit condition for certified issue sleeve.', now() + interval '90 days', now() - interval '32 days');

  update public.player_client_book b
  set mandate_limit_usd = x.limit_usd,
      commission_rate = 0.015,
      calls_completed = x.calls,
      trades_completed = x.trades,
      commission_earned_usd = x.commission,
      last_contact_at = x.last_contact,
      next_review_at = x.next_review,
      updated_at = now()
  from (values
    ('ARN_CLIENT_00001', 750000.00, 1, 2, 1530.00, now() - interval '5 days', now() + interval '7 days'),
    ('ARN_CLIENT_00002', 600000.00, 1, 2, 1065.00, now() - interval '10 days', now() + interval '14 days'),
    ('ARN_CLIENT_00003', 450000.00, 0, 2, 652.50, now() - interval '18 days', now() + interval '30 days'),
    ('ARN_CLIENT_00004', 300000.00, 0, 1, 93.00, now() - interval '25 days', now() + interval '30 days'),
    ('ARN_CLIENT_00005', 250000.00, 1, 1, 165.00, now() - interval '32 days', now() + interval '90 days')
  ) as x(client_id, limit_usd, calls, trades, commission, last_contact, next_review)
  where b.player_id = v_player and b.client_id = x.client_id;
end $$;
