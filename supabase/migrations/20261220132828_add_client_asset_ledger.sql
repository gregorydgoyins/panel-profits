create table if not exists public.player_client_positions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references auth.users(id) on delete cascade,
  client_id text not null,
  instrument_id text not null references public.ppcf_canonical_comics(ppcf_id),
  quantity numeric not null check (quantity > 0),
  grade text not null,
  entry_price_usd numeric not null check (entry_price_usd >= 0),
  market_value_usd numeric not null check (market_value_usd >= 0),
  target_weight_pct numeric not null check (target_weight_pct >= 0 and target_weight_pct <= 100),
  rationale text,
  created_at timestamptz not null default now()
);

create index if not exists player_client_positions_book_idx
  on public.player_client_positions(player_id, client_id);

alter table public.player_client_positions enable row level security;
revoke all on public.player_client_positions from anon;
grant select on public.player_client_positions to authenticated;
drop policy if exists "Players can view own client positions" on public.player_client_positions;
create policy "Players can view own client positions"
  on public.player_client_positions for select to authenticated
  using (player_id = (select auth.uid()));

do $$
declare
  v_player uuid;
begin
  select id into v_player from auth.users where lower(email) = lower('gregorydgoyins@gmail.com') limit 1;
  if v_player is null then raise exception 'Primary player account not found'; end if;

  delete from public.player_client_positions where player_id = v_player;
  insert into public.player_client_positions
    (player_id, client_id, instrument_id, quantity, grade, entry_price_usd, market_value_usd, target_weight_pct, rationale)
  values
    -- Vaughn: larger diversified legacy sleeve, but still many moderate tickets.
    (v_player,'ARN_CLIENT_00001','PPCF-0001275672',1,'CGC 9.6',2500,2500,4.0,'Spider-Man 300: recognizable demand with a defined liquidity exit.'),
    (v_player,'ARN_CLIENT_00001','PPCF-0000014825',4,'CGC 9.6',465,1934,3.0,'Batman breadth position; several copies instead of one trophy copy.'),
    (v_player,'ARN_CLIENT_00001','PPCF-0001274189',8,'CGC 9.6',95,800,2.0,'Spider-Man liquid sleeve with repeatable ticket size.'),
    (v_player,'ARN_CLIENT_00001','PPCF-0001273419',8,'CGC 9.6',92,736,1.5,'X-Men diversification and grade discipline.'),
    (v_player,'ARN_CLIENT_00001','PPCF-0000014147',3,'CGC 9.6',320,1001,2.0,'Batman legacy exposure below single-issue concentration limits.'),
    (v_player,'ARN_CLIENT_00001','PPCF-0000521587',6,'CGC 9.6',98,616,1.0,'Dark Knight Returns sleeve for recognizable secondary liquidity.'),

    -- Robert: balanced Marvel/DC, no duplicate monster-book concentration.
    (v_player,'ARN_CLIENT_00002','PPCF-0000014465',5,'CGC 9.6',198,1030,2.5,'Batman run exposure with manageable per-copy cost.'),
    (v_player,'ARN_CLIENT_00002','PPCF-0000015049',5,'CGC 9.6',250,1295,3.0,'Diversified Batman run position.'),
    (v_player,'ARN_CLIENT_00002','PPCF-0001272477',10,'CGC 9.6',98,1020,2.0,'Spider-Man liquidity and character demand.'),
    (v_player,'ARN_CLIENT_00002','PPCF-0000286194',6,'CGC 9.6',100,612,1.0,'Modern/legacy balance sleeve.'),
    (v_player,'ARN_CLIENT_00002','PPCF-0000418814',8,'CGC 9.6',124,1010,2.0,'Higher-turnover Spider-Man issue exposure.'),
    (v_player,'ARN_CLIENT_00002','PPCF-0000015613',4,'CGC 9.6',98,403,0.8,'Back-issue breadth, not a concentration bet.'),

    -- Margaret: velocity book with smaller lots and more issues.
    (v_player,'ARN_CLIENT_00003','PPCF-0003175871',8,'CGC 9.6',190,1568,2.0,'Modern Batman velocity sleeve.'),
    (v_player,'ARN_CLIENT_00003','PPCF-0000263200',10,'CGC 9.6',118,1214,1.5,'Screen-linked issue, capped sizing.'),
    (v_player,'ARN_CLIENT_00003','PPCF-0001274189',12,'CGC 9.6',95,1224,1.5,'Spider-Man turnover sleeve.'),
    (v_player,'ARN_CLIENT_00003','PPCF-0001273419',10,'CGC 9.6',92,956,1.0,'X-Men breadth and liquidity.'),
    (v_player,'ARN_CLIENT_00003','PPCF-0000015689',8,'CGC 9.6',135,1110,1.5,'Lower-ticket Batman inventory.'),
    (v_player,'ARN_CLIENT_00003','PPCF-0000016984',8,'CGC 9.6',145,1195,1.5,'Controlled legacy sleeve.'),

    -- Philemon: cross-publisher/independent mandate, still catalog-backed.
    (v_player,'ARN_CLIENT_00004','PPCF-0000016097',5,'CGC 9.6',350,1810,2.0,'Legacy Batman position with a clear evidence gate.'),
    (v_player,'ARN_CLIENT_00004','PPCF-0000014924',5,'CGC 9.6',325,1678,2.0,'Second Batman issue keeps the exposure spread across the run.'),
    (v_player,'ARN_CLIENT_00004','PPCF-0000226769',8,'CGC 9.6',99,808,1.0,'Small-copy, high-breadth position.'),
    (v_player,'ARN_CLIENT_00004','PPCF-0001272477',8,'CGC 9.6',98,808,1.0,'Spider-Man cross-publisher anchor.'),
    (v_player,'ARN_CLIENT_00004','PPCF-0000521587',7,'CGC 9.6',98,720,1.0,'Recognizable secondary sleeve.'),
    (v_player,'ARN_CLIENT_00004','PPCF-0001268722',8,'CGC 9.6',99,816,1.0,'Routine graded inventory; no unverified price story.'),

    -- Constantin: special situations, many small experiments rather than five huge assets.
    (v_player,'ARN_CLIENT_00005','PPCF-0000583609',2,'CGC 9.6',475,970,1.5,'Small modern Batman experiment with a hard exit review.'),
    (v_player,'ARN_CLIENT_00005','PPCF-0003175871',3,'CGC 9.6',190,592,1.0,'Repeatable modern ticket size.'),
    (v_player,'ARN_CLIENT_00005','PPCF-0000014465',3,'CGC 9.6',198,618,1.0,'Legacy special situation, sized below 1% per copy.'),
    (v_player,'ARN_CLIENT_00005','PPCF-0000015689',4,'CGC 9.6',135,558,0.8,'Low-ticket issue for turnover testing.'),
    (v_player,'ARN_CLIENT_00005','PPCF-0001274189',5,'CGC 9.6',95,485,0.8,'Spider-Man liquidity test.'),
    (v_player,'ARN_CLIENT_00005','PPCF-0001273419',5,'CGC 9.6',92,469,0.8,'X-Men test position with capped downside.');
end $$;
