-- Alpha portfolio contract. The public catalog is not a personal book.
-- Equity positions and non-equity assets have separate storage and valuation paths.

alter table public.player_careers
  add column if not exists portfolio_book_label text;

update public.player_careers
set portfolio_book_label = coalesce(portfolio_book_label, 'ALPHA_SIMULATED_BOOK')
where cash_usd is not null;

create table if not exists public.player_cash_ledger (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null,
  event_type text not null check (event_type in ('OPENING_BOOK', 'DEPOSIT', 'WITHDRAWAL', 'TRADE_SETTLEMENT', 'COMMISSION', 'ADJUSTMENT')),
  amount_usd numeric not null,
  balance_after_usd numeric not null,
  book_label text not null,
  source text not null,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (player_id, event_key)
);

create index if not exists player_cash_ledger_player_time_idx
  on public.player_cash_ledger(player_id, occurred_at desc);

create table if not exists public.player_equity_positions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references auth.users(id) on delete cascade,
  instrument_id text not null references public.ppcf_canonical_comics(ppcf_id),
  grade text not null,
  quantity numeric not null check (quantity > 0),
  entry_price_usd numeric,
  entry_fee_usd numeric not null default 0 check (entry_fee_usd >= 0),
  price_pp_id text,
  price_snapshot_date date,
  price_source text,
  provenance jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (player_id, instrument_id, grade)
);

create index if not exists player_equity_positions_player_idx
  on public.player_equity_positions(player_id, instrument_id);

create table if not exists public.player_asset_positions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references auth.users(id) on delete cascade,
  asset_id text not null,
  asset_family text not null,
  quantity numeric not null check (quantity > 0),
  entry_price_usd numeric,
  entry_fee_usd numeric not null default 0 check (entry_fee_usd >= 0),
  current_value_usd numeric,
  valuation_as_of timestamptz,
  valuation_source text,
  provenance jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (player_id, asset_id)
);

create index if not exists player_asset_positions_player_idx
  on public.player_asset_positions(player_id, asset_family, asset_id);

create table if not exists public.player_orders (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references auth.users(id) on delete cascade,
  client_id text,
  instrument_type text not null check (instrument_type in ('equity', 'asset')),
  instrument_id text not null,
  side text not null check (side in ('BUY', 'SELL')),
  order_type text not null check (order_type in ('MARKET', 'LIMIT')),
  quantity numeric not null check (quantity > 0),
  limit_price_usd numeric check (limit_price_usd is null or limit_price_usd >= 0),
  status text not null default 'OPEN' check (status in ('OPEN', 'PARTIALLY_FILLED', 'FILLED', 'CANCELLED', 'REJECTED')),
  filled_quantity numeric not null default 0 check (filled_quantity >= 0 and filled_quantity <= quantity),
  average_fill_price_usd numeric,
  total_commission_usd numeric not null default 0,
  total_slippage_usd numeric not null default 0,
  venue text not null default 'CBSE_ORDER_BOOK',
  provenance jsonb not null default '{}'::jsonb,
  requested_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists player_orders_player_time_idx
  on public.player_orders(player_id, requested_at desc);

create table if not exists public.player_order_fills (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.player_orders(id) on delete cascade,
  player_id uuid not null references auth.users(id) on delete cascade,
  instrument_type text not null check (instrument_type in ('equity', 'asset')),
  instrument_id text not null,
  quantity numeric not null check (quantity > 0),
  execution_price_usd numeric not null check (execution_price_usd >= 0),
  commission_rate numeric not null default 0.015 check (commission_rate >= 0 and commission_rate <= 1),
  commission_usd numeric generated always as (quantity * execution_price_usd * commission_rate) stored,
  slippage_bps numeric not null default 0 check (slippage_bps >= 0),
  liquidity_state text not null default 'UNMEASURED',
  provenance jsonb not null default '{}'::jsonb,
  executed_at timestamptz not null default now()
);

create index if not exists player_order_fills_player_time_idx
  on public.player_order_fills(player_id, executed_at desc);

-- The legacy trade ledger remains the compatibility read model, but it now
-- supports both canonical instrument classes and records execution friction.
alter table public.player_trade_ledger
  add column if not exists instrument_type text not null default 'equity',
  add column if not exists order_id uuid,
  add column if not exists slippage_bps numeric not null default 0,
  add column if not exists liquidity_state text not null default 'UNMEASURED',
  add column if not exists provenance jsonb not null default '{}'::jsonb;

alter table public.player_trade_ledger
  drop constraint if exists player_trade_ledger_instrument_id_fkey;

alter table public.player_trade_ledger
  drop constraint if exists player_trade_ledger_instrument_type_check;

alter table public.player_trade_ledger
  add constraint player_trade_ledger_instrument_type_check
  check (instrument_type in ('equity', 'asset'));

alter table public.player_trade_ledger
  add constraint player_trade_ledger_order_id_fkey
  foreign key (order_id) references public.player_orders(id) on delete set null;

-- Backfill only from the player's existing catalog-linked holdings. No new
-- positions, prices, assets, or valuations are invented here.
insert into public.player_equity_positions (
  player_id, instrument_id, grade, quantity, entry_price_usd, entry_fee_usd,
  price_pp_id, price_snapshot_date, price_source, provenance
)
select
  h.player_id, h.instrument_id, coalesce(h.grade, 'Unpriced'), h.quantity,
  h.entry_price_usd, h.entry_fee_usd, h.price_pp_id, h.price_snapshot_date,
  h.price_source,
  jsonb_build_object('source_table', 'player_holdings', 'source_row_id', h.id::text, 'backfilled_at', now())
from public.player_holdings h
where coalesce(h.instrument_type, 'equity') = 'equity'
on conflict (player_id, instrument_id, grade) do update set
  quantity = excluded.quantity,
  entry_price_usd = excluded.entry_price_usd,
  entry_fee_usd = excluded.entry_fee_usd,
  price_pp_id = excluded.price_pp_id,
  price_snapshot_date = excluded.price_snapshot_date,
  price_source = excluded.price_source,
  updated_at = now();

insert into public.player_cash_ledger (
  player_id, event_key, event_type, amount_usd, balance_after_usd,
  book_label, source
)
select
  player_id,
  'ALPHA_SIMULATED_BOOK_OPENING_CASH',
  'OPENING_BOOK',
  cash_usd,
  cash_usd,
  coalesce(portfolio_book_label, 'ALPHA_SIMULATED_BOOK'),
  'player_careers.cash_usd'
from public.player_careers
where cash_usd is not null
on conflict (player_id, event_key) do update set
  amount_usd = excluded.amount_usd,
  balance_after_usd = excluded.balance_after_usd,
  book_label = excluded.book_label,
  source = excluded.source;

-- Account tables are private. The order-book evidence table is public only
-- through its own RLS policy and remains empty until evidence is loaded.
alter table public.player_cash_ledger enable row level security;
alter table public.player_equity_positions enable row level security;
alter table public.player_asset_positions enable row level security;
alter table public.player_orders enable row level security;
alter table public.player_order_fills enable row level security;
alter table public.player_trade_ledger enable row level security;

revoke all on public.player_cash_ledger, public.player_equity_positions, public.player_asset_positions, public.player_orders, public.player_order_fills from anon;
grant select on public.player_cash_ledger, public.player_equity_positions, public.player_asset_positions, public.player_trade_ledger to authenticated;
grant select, insert, update on public.player_orders to authenticated;
grant select on public.player_order_fills to authenticated;

drop policy if exists "Players can view own cash ledger" on public.player_cash_ledger;
create policy "Players can view own cash ledger" on public.player_cash_ledger
  for select to authenticated using (player_id = (select auth.uid()));

drop policy if exists "Players can view own equity positions" on public.player_equity_positions;
create policy "Players can view own equity positions" on public.player_equity_positions
  for select to authenticated using (player_id = (select auth.uid()));

drop policy if exists "Players can view own asset positions" on public.player_asset_positions;
create policy "Players can view own asset positions" on public.player_asset_positions
  for select to authenticated using (player_id = (select auth.uid()));

drop policy if exists "Players can view own orders" on public.player_orders;
create policy "Players can view own orders" on public.player_orders
  for select to authenticated using (player_id = (select auth.uid()));

drop policy if exists "Players can create own orders" on public.player_orders;
create policy "Players can create own orders" on public.player_orders
  for insert to authenticated with check (player_id = (select auth.uid()));

drop policy if exists "Players can update own orders" on public.player_orders;
create policy "Players can update own orders" on public.player_orders
  for update to authenticated using (player_id = (select auth.uid()))
  with check (player_id = (select auth.uid()));

drop policy if exists "Players can view own fills" on public.player_order_fills;
create policy "Players can view own fills" on public.player_order_fills
  for select to authenticated using (player_id = (select auth.uid()));

drop policy if exists "Players can view own trade ledger" on public.player_trade_ledger;
create policy "Players can view own trade ledger" on public.player_trade_ledger
  for select to authenticated using (player_id = (select auth.uid()));
