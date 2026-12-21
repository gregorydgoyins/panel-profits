alter table public.comic_print_run_evidence
  drop constraint if exists comic_print_run_evidence_source_kind_check;
alter table public.comic_print_run_evidence
  add constraint comic_print_run_evidence_source_kind_check check (source_kind in (
    'PUBLISHER_PRINT_RUN_EXACT',
    'USPS_STATEMENT_NET_PRESS_RUN',
    'USPS_STATEMENT_PAID_CIRCULATION',
    'DIAMOND_COMICHRON_DIRECT_MARKET',
    'COMICHRON_UNIT_ESTIMATE',
    'PRINTRUN_MODEL',
    'CATALOG_MODEL'
  ));
