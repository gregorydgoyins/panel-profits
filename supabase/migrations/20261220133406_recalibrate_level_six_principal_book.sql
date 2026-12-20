-- Recalibrate the test account to the Arnveld level-6 peer benchmark.
-- Peer basis: mean client AUM $4.516M x mean level-6 coverage 10.6 = ~$47.9M.

update public.player_careers
set
  career_level = 6,
  career_title = 'Principal Desk Analyst',
  role = 'principal',
  cash_usd = 2000000.00,
  updated_at = now()
where player_id = '512155a2-9380-4152-ac27-5547d40c1bb4';

update public.player_client_book
set
  coverage_role = 'principal',
  mandate_limit_usd = case priority
    when 1 then 14400000.00
    when 2 then 11500000.00
    when 3 then 9000000.00
    when 4 then 7100000.00
    when 5 then 6000000.00
  end,
  notes = case priority
    when 1 then 'Anchor institutional mandate; concentrated comic-equity core with liquidity guardrails.'
    when 2 then 'Growth mandate; diversified equities and event-driven sleeves with quarterly rebalance.'
    when 3 then 'Balanced mandate; income, quality, and selective alternative assets.'
    when 4 then 'Smaller tactical mandate; granular positions and strict risk budget.'
    when 5 then 'Emerging mandate; measured risk, liquidity first, and documented trade thesis.'
  end,
  updated_at = now()
where player_id = '512155a2-9380-4152-ac27-5547d40c1bb4';
