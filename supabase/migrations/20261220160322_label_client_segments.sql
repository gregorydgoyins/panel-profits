alter table public.player_client_book
  add column if not exists client_segment text;

update public.player_client_book
set client_segment = case priority
  when 1 then 'institutional'
  when 2 then 'family_office_vhnw'
  when 3 then 'hnw'
  when 4 then 'hnw'
  when 5 then 'wealthy_private'
end,
updated_at = now()
where player_id = '512155a2-9380-4152-ac27-5547d40c1bb4';

alter table public.player_client_book
  add constraint player_client_book_client_segment_check
  check (client_segment is null or client_segment in ('institutional', 'family_office_vhnw', 'hnw', 'wealthy_private'));
