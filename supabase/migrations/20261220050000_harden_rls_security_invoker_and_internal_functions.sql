-- Keep API views subject to the underlying table RLS policies.
alter view public.pp_comics set (security_invoker = true);
alter view public.pp_character_individuals set (security_invoker = true);
alter view public.pp_universe_census_v2 set (security_invoker = true);

-- These are internal maintenance RPCs, not client-callable endpoints.
revoke execute on function public.gcs_live_step() from public, anon, authenticated;
revoke execute on function public.refresh_arnveld_pc_broker_certifications(date) from public, anon, authenticated;
revoke execute on function public.refresh_arnveld_pc_client_development(date) from public, anon, authenticated;
