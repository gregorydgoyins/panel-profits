-- Alpha contract: equities and assets are different instrument classes.
-- Equity is the atomic CBSE comic instrument. Asset is every non-equity product.
alter table public.player_holdings
  add column if not exists instrument_type text not null default 'equity';

alter table public.player_holdings
  drop constraint if exists player_holdings_instrument_type_check;

alter table public.player_holdings
  add constraint player_holdings_instrument_type_check
  check (instrument_type in ('equity', 'asset'));

alter table public.player_client_positions
  add column if not exists instrument_type text not null default 'equity';

alter table public.player_client_positions
  drop constraint if exists player_client_positions_instrument_type_check;

alter table public.player_client_positions
  add constraint player_client_positions_instrument_type_check
  check (instrument_type in ('equity', 'asset'));

-- Instrument-level liquidity evidence. This is deliberately independent of
-- holdings and of the asset/equity registries: an instrument may be known but
-- still have no proven executable liquidity center.
create table if not exists public.cbse_liquidity_centers (
  instrument_type text not null check (instrument_type in ('equity', 'asset')),
  instrument_id text not null,
  anchor_grade text,
  liquidity_state text not null default 'UNMEASURED'
    check (liquidity_state in ('HIGH_LIQUIDITY_DEPTH', 'MODERATE_LIQUIDITY', 'THIN_AUCTION_FLOAT', 'ILLIQUID_SPECIALTY', 'UNMEASURED')),
  active_float_copies numeric,
  trailing_12m_sales numeric,
  bid_depth_usd numeric,
  ask_depth_usd numeric,
  spread_bps numeric,
  max_order_notional_usd numeric,
  evidence_confidence text not null default 'UNMEASURED'
    check (evidence_confidence in ('VERIFIED', 'PARTIAL', 'UNMEASURED')),
  source text,
  evidence jsonb not null default '{}'::jsonb,
  measured_at timestamptz,
  notes text,
  primary key (instrument_type, instrument_id)
);

create index if not exists cbse_liquidity_centers_type_state_idx
  on public.cbse_liquidity_centers (instrument_type, liquidity_state);

alter table public.cbse_liquidity_centers enable row level security;
revoke all on public.cbse_liquidity_centers from anon, authenticated;
grant select on public.cbse_liquidity_centers to anon, authenticated;

drop policy if exists "Anyone can view published liquidity centers" on public.cbse_liquidity_centers;
create policy "Anyone can view published liquidity centers"
  on public.cbse_liquidity_centers for select
  to anon, authenticated
  using (true);
