-- $42M institutional book across five real Arnveld client identities.
-- The level-6 peer figure of ~10.6 clients is a coverage-capacity benchmark,
-- not a claim that every assigned account is the same size.

update public.player_client_book
set
  mandate_limit_usd = case priority
    when 1 then 13500000.00 -- VHNW anchor
    when 2 then 10500000.00 -- VHNW / upper HNW
    when 3 then 7500000.00  -- HNW balanced
    when 4 then 5500000.00  -- HNW tactical
    when 5 then 5000000.00  -- wealthy / emerging
  end,
  notes = case priority
    when 1 then 'Very-high-net-worth anchor mandate; concentrated comic-equity core with liquidity guardrails and institutional reporting.'
    when 2 then 'Upper high-net-worth mandate; diversified Marvel/DC equities and event-driven sleeves with quarterly rebalance.'
    when 3 then 'High-net-worth balanced mandate; quality, income, and selective alternative assets with measured turnover.'
    when 4 then 'High-net-worth tactical mandate; granular positions, strict risk budget, and documented exit conditions.'
    when 5 then 'Wealthy emerging mandate; liquidity first, small repeatable trades, and suitability review before scaling.'
  end,
  updated_at = now()
where player_id = '512155a2-9380-4152-ac27-5547d40c1bb4';
