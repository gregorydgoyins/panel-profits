-- Correct the desk state to a realistic senior-analyst book:
-- $250,000 personal starting capital, a granular personal sleeve, and a
-- separate $15,000,000 simulated client coverage book.

alter table public.player_client_activity
  add column if not exists instrument_id text references public.ppcf_canonical_comics(ppcf_id),
  add column if not exists quoted_price_usd numeric,
  add column if not exists quoted_grade text,
  add column if not exists thesis text,
  add column if not exists talking_points text;

grant select on public.player_client_activity to authenticated;

do $$
declare
  v_player uuid;
begin
  select id into v_player from auth.users where lower(email) = lower('gregorydgoyins@gmail.com') limit 1;
  if v_player is null then
    raise exception 'Primary player account not found';
  end if;

  -- Personal capital is deliberately separate from client AUM.
  update public.player_careers
  set cash_usd = 250000.00,
      pnl = 0,
      total_deals = 8,
      updated_at = now()
  where player_id = v_player;

  -- Replace the prior trophy-book seed with a normal, tradable personal sleeve.
  delete from public.player_holdings where player_id = v_player;
  insert into public.player_holdings
    (player_id, instrument_id, quantity, grade, acquired_at, entry_price_usd, entry_fee_usd, price_pp_id, price_snapshot_date, price_source)
  values
    (v_player, 'PPCF-0001274189', 2, 'CGC 9.6', now() - interval '180 days', 95.00, 2.85, '3374049', date '2026-11-15', 'Panel Profits Price History · PP 3374049'),
    (v_player, 'PPCF-0001273419', 1, 'CGC 9.6', now() - interval '165 days', 92.00, 2.76, '3470820', date '2026-11-15', 'Panel Profits Price History · PP 3470820'),
    (v_player, 'PPCF-0000015613', 1, 'CGC 9.6', now() - interval '150 days', 98.00, 2.94, '2316407', date '2026-11-15', 'Panel Profits Price History · PP 2316407'),
    (v_player, 'PPCF-0000226769', 1, 'CGC 9.6', now() - interval '135 days', 99.00, 2.97, '3440870', date '2026-11-15', 'Panel Profits Price History · PP 3440870'),
    (v_player, 'PPCF-0001268722', 1, 'CGC 9.6', now() - interval '120 days', 99.00, 2.97, '2316488', date '2026-11-15', 'Panel Profits Price History · PP 2316488'),
    (v_player, 'PPCF-0000286194', 1, 'CGC 9.6', now() - interval '105 days', 100.00, 3.00, '3441135', date '2026-11-15', 'Panel Profits Price History · PP 3441135'),
    (v_player, 'PPCF-0001272477', 1, 'CGC 9.6', now() - interval '90 days', 98.00, 2.94, '3374027', date '2026-11-15', 'Panel Profits Price History · PP 3374027'),
    (v_player, 'PPCF-0000521587', 1, 'CGC 9.6', now() - interval '75 days', 98.00, 2.94, '3513825', date '2026-11-15', 'Panel Profits Price History · PP 3513825');

  delete from public.player_trade_ledger where player_id = v_player;
  insert into public.player_trade_ledger
    (player_id, client_id, instrument_id, side, quantity, execution_price_usd, commission_rate, venue, executed_at, notes)
  values
    (v_player, null, 'PPCF-0001274189', 'BUY', 2, 95.00, 0.015, 'Arnveld personal book', now() - interval '180 days', 'Two-copy Spider-Man sleeve; liquid grade and modest ticket size.'),
    (v_player, null, 'PPCF-0001273419', 'BUY', 1, 92.00, 0.015, 'Arnveld personal book', now() - interval '165 days', 'X-Men exposure kept small and grade-specific.'),
    (v_player, null, 'PPCF-0000015613', 'BUY', 1, 98.00, 0.015, 'Arnveld personal book', now() - interval '150 days', 'Batman back-issue liquidity sleeve.'),
    (v_player, null, 'PPCF-0000226769', 'BUY', 1, 99.00, 0.015, 'Arnveld personal book', now() - interval '135 days', 'Single-copy test position; no concentration risk.'),
    (v_player, null, 'PPCF-0001268722', 'BUY', 1, 99.00, 0.015, 'Arnveld personal book', now() - interval '120 days', 'Routine graded inventory position.'),
    (v_player, null, 'PPCF-0000286194', 'BUY', 1, 100.00, 0.015, 'Arnveld personal book', now() - interval '105 days', 'Small modern/legacy balance sleeve.'),
    (v_player, null, 'PPCF-0001272477', 'BUY', 1, 98.00, 0.015, 'Arnveld personal book', now() - interval '90 days', 'Spider-Man liquidity test.'),
    (v_player, null, 'PPCF-0000521587', 'BUY', 1, 98.00, 0.015, 'Arnveld personal book', now() - interval '75 days', 'Recognizable character, controlled downside.'),
    (v_player, 'ARN_CLIENT_00001', 'PPCF-0001275672', 'BUY', 1, 2500.00, 0.015, 'Arnveld bilateral desk', now() - interval '12 days', 'Spider-Man 300 quote at 9.6; client approval pending thesis review.'),
    (v_player, 'ARN_CLIENT_00002', 'PPCF-0001274189', 'BUY', 3, 100.00, 0.015, 'Arnveld bilateral desk', now() - interval '20 days', 'Small, liquid Spider-Man sleeve; position sized below mandate limit.');

  delete from public.player_client_activity where player_id = v_player;
  insert into public.player_client_activity
    (player_id, client_id, activity_type, subject, duration_minutes, outcome, next_action_at, occurred_at, instrument_id, quoted_price_usd, quoted_grade, thesis, talking_points)
  values
    (v_player, 'ARN_CLIENT_00001', 'TRADE_REVIEW', 'Spider-Man 300 — client quote and thesis', 26,
      'Quote prepared for client review; no execution until grade, liquidity, and exit assumptions are confirmed.', now() + interval '3 days', now() - interval '2 days',
      'PPCF-0001275672', 2500.00, 'CGC 9.6',
      'At $2,500 in CGC 9.6, the position is sized as a liquid character-led sleeve rather than a trophy-book bet. The thesis is first-party demand, recognizable cover/character value, and a defined exit if the 12-month sales velocity softens.',
      'Confirm recent 9.6 comps; compare 9.8 premium; ask whether the client wants liquidity or long-duration appreciation; cap exposure at the approved sleeve weight.'),
    (v_player, 'ARN_CLIENT_00002', 'CLIENT_CALL', 'Balanced Marvel/DC allocation review', 31,
      'Client accepted diversified sleeves and rejected any single five-figure concentration.', now() + interval '14 days', now() - interval '7 days',
      null, null, null,
      'Keep recognizable keys as satellites and use smaller graded positions for liquidity and breadth.',
      'Discuss concentration, grade spread, bid/ask friction, and what would invalidate the thesis.'),
    (v_player, 'ARN_CLIENT_00003', 'CLIENT_MEETING', 'Mandate sizing and cash discipline', 38,
      'Client wants cash reserves preserved and position sizes tied to actual quoted markets.', now() + interval '30 days', now() - interval '12 days',
      null, null, null,
      'The book should reflect the mandate limit, not pretend every client owns the same assets.',
      'Review cash buffer, target weights, turnover, commissions, and the next three executable ideas.'),
    (v_player, 'ARN_CLIENT_00004', 'TRADE_REVIEW', 'Evidence gate for independent issues', 22,
      'No trade without a price observation, provenance note, and exit condition.', now() + interval '30 days', now() - interval '18 days',
      null, null, null,
      'Narrative is not a price. Every recommendation needs a source, a grade, a size, and a reason to sell.',
      'Record the comp set, liquidity tier, downside case, and client suitability before presenting the idea.'),
    (v_player, 'ARN_CLIENT_00005', 'CLIENT_CALL', 'Quarterly special-situations review', 19,
      'Client approved small experiments only; no monster-book accumulation.', now() + interval '90 days', now() - interval '28 days',
      null, null, null,
      'Use small, repeatable trades and preserve optionality rather than forcing a dramatic portfolio story.',
      'Track catalyst, expected hold period, commission drag, and a hard exit trigger.');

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
    ('ARN_CLIENT_00001', 5250000.00, 5, 1, 37.50, now() - interval '2 days', now() + interval '3 days'),
    ('ARN_CLIENT_00002', 3750000.00, 7, 4, 19.50, now() - interval '7 days', now() + interval '14 days'),
    ('ARN_CLIENT_00003', 2250000.00, 4, 2, 0.00, now() - interval '12 days', now() + interval '30 days'),
    ('ARN_CLIENT_00004', 1650000.00, 3, 1, 0.00, now() - interval '18 days', now() + interval '30 days'),
    ('ARN_CLIENT_00005', 2100000.00, 2, 1, 0.00, now() - interval '28 days', now() + interval '90 days')
  ) as x(client_id, limit_usd, calls, trades, commission, last_contact, next_review)
  where b.player_id = v_player and b.client_id = x.client_id;

end $$;
