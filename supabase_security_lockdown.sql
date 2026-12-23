-- Panel Profits Security Lockdown (v5)
-- 1. Enable Row-Level Security on all v5 supply & census tables
ALTER TABLE public.panel_profits_supply_model_v5 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.panel_profits_cgc_115_slots_v5 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.panel_profits_import_manifests_v5 ENABLE ROW LEVEL SECURITY;

-- 2. Revoke direct REST/SQL table privileges from anon & authenticated; retain service_role
REVOKE ALL ON TABLE public.panel_profits_supply_model_v5 FROM anon, authenticated;
REVOKE ALL ON TABLE public.panel_profits_cgc_115_slots_v5 FROM anon, authenticated;
REVOKE ALL ON TABLE public.panel_profits_import_manifests_v5 FROM anon, authenticated;
REVOKE ALL ON TABLE public.panel_profits_scarcity_roi_mv5 FROM anon, authenticated;
REVOKE ALL ON TABLE public.panel_profits_scarcity_roi_v5 FROM anon, authenticated;

GRANT ALL ON TABLE public.panel_profits_supply_model_v5 TO service_role;
GRANT ALL ON TABLE public.panel_profits_cgc_115_slots_v5 TO service_role;
GRANT ALL ON TABLE public.panel_profits_import_manifests_v5 TO service_role;
GRANT ALL ON TABLE public.panel_profits_scarcity_roi_mv5 TO service_role;
GRANT ALL ON TABLE public.panel_profits_scarcity_roi_v5 TO service_role;

-- 3. Clamp p_limit strictly between 1 and 50 on all 4 public screener RPCs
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
