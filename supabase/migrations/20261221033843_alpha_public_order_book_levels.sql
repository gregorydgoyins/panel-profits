create table if not exists public.cbse_order_book_levels (
  id uuid primary key default gen_random_uuid(),
  instrument_type text not null check (instrument_type in ('equity', 'asset')),
  instrument_id text not null,
  grade text,
  side text not null check (side in ('BID', 'ASK')),
  price_usd numeric not null check (price_usd >= 0),
  quantity numeric not null check (quantity > 0),
  remaining_quantity numeric not null check (remaining_quantity >= 0 and remaining_quantity <= quantity),
  source text not null,
  liquidity_state text not null default 'UNMEASURED',
  observed_at timestamptz not null,
  expires_at timestamptz,
  provenance jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists cbse_order_book_lookup_idx
  on public.cbse_order_book_levels(instrument_type, instrument_id, grade, side, price_usd, observed_at desc);

alter table public.cbse_order_book_levels enable row level security;
revoke all on public.cbse_order_book_levels from anon, authenticated;
grant select on public.cbse_order_book_levels to anon, authenticated;
drop policy if exists "Anyone can view measured order book levels" on public.cbse_order_book_levels;
create policy "Anyone can view measured order book levels"
  on public.cbse_order_book_levels for select to anon, authenticated
  using (liquidity_state <> 'UNMEASURED' and observed_at <= now() and (expires_at is null or expires_at > now()));
