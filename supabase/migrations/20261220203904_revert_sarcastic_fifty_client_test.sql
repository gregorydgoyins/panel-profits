-- Undo the sarcastic 50-client stress test without touching shared Arnveld data.
-- Keep the real five Arnveld relationships assigned to the player.

alter table public.player_client_book
  add column if not exists client_behavior_archetype text;

delete from public.player_client_book
where player_id = '512155a2-9380-4152-ac27-5547d40c1bb4'
  and client_id not in (
    'ARN_CLIENT_00001',
    'ARN_CLIENT_00002',
    'ARN_CLIENT_00003',
    'ARN_CLIENT_00004',
    'ARN_CLIENT_00005'
  );

alter table public.player_client_book
  drop constraint if exists player_client_book_priority_check;

update public.player_client_book
set
  client_segment = 'institutional',
  client_behavior_archetype = case client_id
    when 'ARN_CLIENT_00001' then 'benchmark_disciplined'
    when 'ARN_CLIENT_00002' then 'benchmark_disciplined'
    when 'ARN_CLIENT_00003' then 'mandate_guardian'
    when 'ARN_CLIENT_00004' then 'mandate_guardian'
    when 'ARN_CLIENT_00005' then 'allocation_committee'
  end,
  priority = case client_id
    when 'ARN_CLIENT_00001' then 1
    when 'ARN_CLIENT_00002' then 2
    when 'ARN_CLIENT_00003' then 3
    when 'ARN_CLIENT_00004' then 4
    when 'ARN_CLIENT_00005' then 5
  end,
  mandate_limit_usd = case client_id
    when 'ARN_CLIENT_00001' then 13500000
    when 'ARN_CLIENT_00002' then 10500000
    when 'ARN_CLIENT_00003' then 7500000
    when 'ARN_CLIENT_00004' then 5500000
    when 'ARN_CLIENT_00005' then 5000000
  end,
  review_cadence = case client_id
    when 'ARN_CLIENT_00001' then 'weekly'
    when 'ARN_CLIENT_00002' then 'biweekly'
    when 'ARN_CLIENT_00003' then 'monthly'
    when 'ARN_CLIENT_00004' then 'monthly'
    when 'ARN_CLIENT_00005' then 'quarterly'
  end,
  coverage_role = 'senior_desk_analyst',
  notes = case client_id
    when 'ARN_CLIENT_00001' then 'Anchor relationship; prioritize verified provenance and liquidity windows.'
    when 'ARN_CLIENT_00002' then 'Watch concentration and avoid duplicate character exposure.'
    when 'ARN_CLIENT_00003' then 'Track turnover, news pressure, and the cost of liquidity.'
    when 'ARN_CLIENT_00004' then 'No unverified price stories; escalate missing provenance.'
    when 'ARN_CLIENT_00005' then 'Small risk budget; require a clear catalyst and exit condition.'
  end,
  updated_at = now()
where player_id = '512155a2-9380-4152-ac27-5547d40c1bb4'
  and client_id in (
    'ARN_CLIENT_00001',
    'ARN_CLIENT_00002',
    'ARN_CLIENT_00003',
    'ARN_CLIENT_00004',
    'ARN_CLIENT_00005'
  );

alter table public.player_client_book
  add constraint player_client_book_priority_check
  check (priority >= 1 and priority <= 5);

update public.player_careers
set
  career_level = 6,
  career_title = 'Senior Desk Analyst',
  role = 'senior_desk_analyst',
  cash_usd = 2000000,
  updated_at = now()
where player_id = '512155a2-9380-4152-ac27-5547d40c1bb4';
