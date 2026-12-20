-- Expand the personal book with more small, catalog-linked positions.
-- This is still a modest analyst sleeve: one copy per issue, no trophy assets.
do $$
declare
  v_player uuid;
begin
  select id into v_player from auth.users where lower(email) = lower('gregorydgoyins@gmail.com') limit 1;
  if v_player is null then
    raise exception 'Primary player account not found';
  end if;

  insert into public.player_holdings
    (player_id, instrument_id, quantity, grade, acquired_at, entry_price_usd, entry_fee_usd, price_pp_id, price_snapshot_date, price_source)
  values
    (v_player, 'PPCF-0000583609', 1, 'CGC 9.6', now() - interval '68 days', 475.00, 14.25, '7566453', date '2026-11-15', 'Panel Profits Price History · PP 7566453'),
    (v_player, 'PPCF-0003175871', 1, 'CGC 9.6', now() - interval '62 days', 190.00, 5.70, '8713736', date '2026-11-15', 'Panel Profits Price History · PP 8713736'),
    (v_player, 'PPCF-0000418814', 1, 'CGC 9.6', now() - interval '56 days', 124.00, 3.72, '3371806', date '2026-11-15', 'Panel Profits Price History · PP 3371806'),
    (v_player, 'PPCF-0000263200', 1, 'CGC 9.6', now() - interval '50 days', 118.00, 3.54, '5327444', date '2026-11-15', 'Panel Profits Price History · PP 5327444'),
    (v_player, 'PPCF-0000014147', 1, 'CGC 9.6', now() - interval '44 days', 320.00, 9.60, '2315946', date '2026-11-15', 'Panel Profits Price History · PP 2315946'),
    (v_player, 'PPCF-0000014465', 1, 'CGC 9.6', now() - interval '38 days', 198.00, 5.94, '2315955', date '2026-11-15', 'Panel Profits Price History · PP 2315955'),
    (v_player, 'PPCF-0000014825', 1, 'CGC 9.6', now() - interval '32 days', 465.00, 13.95, '2315966', date '2026-11-15', 'Panel Profits Price History · PP 2315966'),
    (v_player, 'PPCF-0000014924', 1, 'CGC 9.6', now() - interval '26 days', 325.00, 9.75, '2315967', date '2026-11-15', 'Panel Profits Price History · PP 2315967'),
    (v_player, 'PPCF-0000015049', 1, 'CGC 9.6', now() - interval '20 days', 250.00, 7.50, '2316399', date '2026-11-15', 'Panel Profits Price History · PP 2316399'),
    (v_player, 'PPCF-0000015689', 1, 'CGC 9.6', now() - interval '14 days', 135.00, 4.05, '2316408', date '2026-11-15', 'Panel Profits Price History · PP 2316408'),
    (v_player, 'PPCF-0000016097', 1, 'CGC 9.6', now() - interval '8 days', 350.00, 10.50, '2316413', date '2026-11-15', 'Panel Profits Price History · PP 2316413'),
    (v_player, 'PPCF-0000016984', 1, 'CGC 9.6', now() - interval '3 days', 145.00, 4.35, '2316425', date '2026-11-15', 'Panel Profits Price History · PP 2316425');

  insert into public.player_trade_ledger
    (player_id, client_id, instrument_id, side, quantity, execution_price_usd, commission_rate, venue, executed_at, notes)
  values
    (v_player, null, 'PPCF-0000583609', 'BUY', 1, 475.00, 0.015, 'Arnveld personal book', now() - interval '68 days', 'Small modern Batman allocation; keep below sleeve concentration limit.'),
    (v_player, null, 'PPCF-0003175871', 'BUY', 1, 190.00, 0.015, 'Arnveld personal book', now() - interval '62 days', 'One-copy modern issue; liquidity-first sizing.'),
    (v_player, null, 'PPCF-0000418814', 'BUY', 1, 124.00, 0.015, 'Arnveld personal book', now() - interval '56 days', 'Spider-Man position added at a controlled ticket.'),
    (v_player, null, 'PPCF-0000263200', 'BUY', 1, 118.00, 0.015, 'Arnveld personal book', now() - interval '50 days', 'Movie-linked issue; small exposure only.'),
    (v_player, null, 'PPCF-0000014147', 'BUY', 1, 320.00, 0.015, 'Arnveld personal book', now() - interval '44 days', 'Batman back-issue breadth position.'),
    (v_player, null, 'PPCF-0000014465', 'BUY', 1, 198.00, 0.015, 'Arnveld personal book', now() - interval '38 days', 'Single graded copy; no leverage.'),
    (v_player, null, 'PPCF-0000014825', 'BUY', 1, 465.00, 0.015, 'Arnveld personal book', now() - interval '32 days', 'Higher end of the personal sleeve, still below a trophy allocation.'),
    (v_player, null, 'PPCF-0000014924', 'BUY', 1, 325.00, 0.015, 'Arnveld personal book', now() - interval '26 days', 'Routine inventory addition.'),
    (v_player, null, 'PPCF-0000015049', 'BUY', 1, 250.00, 0.015, 'Arnveld personal book', now() - interval '20 days', 'Diversified Batman run exposure.'),
    (v_player, null, 'PPCF-0000015689', 'BUY', 1, 135.00, 0.015, 'Arnveld personal book', now() - interval '14 days', 'Low-ticket liquidity position.'),
    (v_player, null, 'PPCF-0000016097', 'BUY', 1, 350.00, 0.015, 'Arnveld personal book', now() - interval '8 days', 'One-copy legacy position.'),
    (v_player, null, 'PPCF-0000016984', 'BUY', 1, 145.00, 0.015, 'Arnveld personal book', now() - interval '3 days', 'Small close-out position for breadth.');

  update public.player_careers
  set total_deals = 20, updated_at = now()
  where player_id = v_player;
end $$;
