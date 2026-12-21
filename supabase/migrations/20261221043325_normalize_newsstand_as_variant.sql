-- Newsstand is a distribution/variant designation. It is not the direct
-- edition flag and should never be inferred merely from an old publication
-- year. The one legacy row that used it as the base edition is normalized.
update public.pp_series_rows_full
set pp_direct = null,
    pp_edition = null
where lower(coalesce(pp_direct, '')) = 'newsstand'
  and lower(coalesce(pp_variant, '')) = ''
  and lower(coalesce(pp_variant_kind, '')) = '';

-- Repair the catalog identity for the issue used in the census audit. GCD is
-- the bibliographic authority for series/issue identity; PriceCharting remains
-- the source product identifier.
update public.pp_series_rows_full
set pp_series = 'The New Titans Annual',
    pp_title = 'The New Titans Annual #7 (1991)',
    pp_issue = '7',
    pp_publication_year = 1991,
    gcd_issue_id = 48995,
    gcd_series_id = 3814
where pp_id = '10021247';
