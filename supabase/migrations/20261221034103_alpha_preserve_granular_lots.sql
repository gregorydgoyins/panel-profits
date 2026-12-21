-- Preserve every source holding and future fill as a separate lot. A position
-- row is not an aggregate instrument balance: entry price, grade, provenance,
-- and cost basis must remain auditable at lot level.

alter table public.player_equity_positions
  add column if not exists lot_key text not null default gen_random_uuid()::text;

alter table public.player_asset_positions
  add column if not exists lot_key text not null default gen_random_uuid()::text;

alter table public.player_equity_positions
  drop constraint if exists player_equity_positions_player_id_instrument_id_grade_key;

alter table public.player_asset_positions
  drop constraint if exists player_asset_positions_player_id_asset_id_key;

create unique index if not exists player_equity_positions_player_lot_idx
  on public.player_equity_positions(player_id, lot_key);

create unique index if not exists player_asset_positions_player_lot_idx
  on public.player_asset_positions(player_id, lot_key);

-- Rebuild only the new equity read model from the already-existing holdings.
-- This does not invent positions; it restores one row per legacy holding.
delete from public.player_equity_positions;

insert into public.player_equity_positions (
  player_id, instrument_id, grade, quantity, entry_price_usd, entry_fee_usd,
  price_pp_id, price_snapshot_date, price_source, provenance, lot_key
)
select
  h.player_id,
  h.instrument_id,
  coalesce(h.grade, 'Unpriced'),
  h.quantity,
  h.entry_price_usd,
  h.entry_fee_usd,
  h.price_pp_id,
  h.price_snapshot_date,
  h.price_source,
  jsonb_build_object(
    'source_table', 'player_holdings',
    'source_row_id', h.id::text,
    'backfilled_at', now()
  ),
  h.id::text
from public.player_holdings h
where coalesce(h.instrument_type, 'equity') = 'equity';
