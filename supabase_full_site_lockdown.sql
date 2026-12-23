-- Panel Profits Full-Site Database Security Lockdown
-- Covers ALL tables, views, and materialized views in public schema.

-- 1. Enable Row-Level Security on EVERY base table in public schema
DO $$
DECLARE
    tbl RECORD;
BEGIN
    FOR tbl IN
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = 'public'
    LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl.tablename);
    END LOOP;
END $$;

-- 2. Revoke ALL direct table/view/matview privileges from anon and authenticated
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;

-- 3. Retain full server-side access for service_role
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- 4. Explicit authenticated user-owned RLS policies for personal user tables
DO $$
DECLARE
    utbl TEXT;
    has_user_id BOOLEAN;
BEGIN
    FOREACH utbl IN ARRAY ARRAY[
        'user_issue_watchlists',
        'watchlist_items',
        'collections',
        'collection_items',
        'player_alerts',
        'player_holdings',
        'player_orders',
        'player_asset_positions',
        'player_equity_positions'
    ]
    LOOP
        IF to_regclass(format('public.%I', utbl)) IS NOT NULL THEN
            SELECT EXISTS (
                SELECT 1
                FROM information_schema.columns
                WHERE table_schema = 'public'
                  AND table_name = utbl
                  AND column_name = 'user_id'
            ) INTO has_user_id;

            IF has_user_id THEN
                EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.%I TO authenticated;', utbl);
                EXECUTE format('DROP POLICY IF EXISTS p_owner_all ON public.%I;', utbl);
                EXECUTE format(
                    'CREATE POLICY p_owner_all ON public.%I FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);',
                    utbl
                );
            END IF;
        END IF;
    END LOOP;

    -- Profiles table (keyed by id = auth.uid())
    IF to_regclass('public.profiles') IS NOT NULL THEN
        GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;
        DROP POLICY IF EXISTS p_profile_owner ON public.profiles;
        CREATE POLICY p_profile_owner ON public.profiles
            FOR ALL TO authenticated
            USING (auth.uid() = id)
            WITH CHECK (auth.uid() = id);
    END IF;
END $$;

-- 5. Clamp p_limit strictly between 1 and 50 on all 4 public screener RPCs
DO $$
DECLARE
    fn_name TEXT;
    fn_oid OID;
    fn_def TEXT;
    patched_def TEXT;
BEGIN
    FOREACH fn_name IN ARRAY ARRAY[
        'screen_grading_arbitrage',
        'screen_edition_mispricings',
        'screen_condition_sleepers',
        'screen_cross_era_index'
    ]
    LOOP
        SELECT p.oid INTO fn_oid
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public' AND p.proname = fn_name
        LIMIT 1;

        IF fn_oid IS NOT NULL THEN
            fn_def := pg_get_functiondef(fn_oid);
            IF fn_def NOT ILIKE '%LEAST(GREATEST(COALESCE(p_limit, 25), 1), 50)%' THEN
                patched_def := regexp_replace(
                    fn_def,
                    'LIMIT\s+COALESCE\s*\(\s*p_limit\s*,\s*\d+\s*\)',
                    'LIMIT LEAST(GREATEST(COALESCE(p_limit, 25), 1), 50)',
                    'gi'
                );
                IF patched_def = fn_def THEN
                    patched_def := regexp_replace(
                        fn_def,
                        'LIMIT\s+p_limit\b',
                        'LIMIT LEAST(GREATEST(COALESCE(p_limit, 25), 1), 50)',
                        'gi'
                    );
                END IF;
                IF patched_def <> fn_def THEN
                    EXECUTE patched_def;
                END IF;
            END IF;
        END IF;
    END LOOP;
END $$;
