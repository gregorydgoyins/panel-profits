-- Keep one canonical onboarding RPC. An older deployment created a second
-- overload with an extra p_entry_path argument, which makes PostgREST unable
-- to resolve calls that provide only p_display_name.
DROP FUNCTION IF EXISTS public.complete_player_onboarding(TEXT, TEXT);
DROP FUNCTION IF EXISTS public.complete_player_onboarding(TEXT);

CREATE FUNCTION public.complete_player_onboarding(p_display_name TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  current_user_id UUID := auth.uid();
  current_step TEXT;
  normalized_name TEXT := NULLIF(BTRIM(p_display_name), '');
BEGIN
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF normalized_name IS NULL OR char_length(normalized_name) < 2 THEN
    RAISE EXCEPTION 'Display name must contain at least two characters';
  END IF;

  SELECT onboarding_step
    INTO current_step
    FROM public.profiles
   WHERE id = current_user_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Player profile does not exist';
  END IF;

  IF current_step = 'complete' THEN
    RETURN jsonb_build_object('status', 'already_complete', 'player_id', current_user_id);
  END IF;

  UPDATE public.profiles
     SET username = normalized_name,
         onboarding_step = 'complete',
         onboarding_completed_at = COALESCE(onboarding_completed_at, now())
   WHERE id = current_user_id;

  RETURN jsonb_build_object('status', 'complete', 'player_id', current_user_id);
END;
$$;

REVOKE ALL ON FUNCTION public.complete_player_onboarding(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_player_onboarding(TEXT) TO authenticated;
