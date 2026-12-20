export const CANONICAL_SUPABASE_URL = "https://vbcmjmakluyjnsmisoth.supabase.co";
export const CANONICAL_SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_xrJFtqLWJZlN_V76l7Csug_uBAPfgjc";
/** Service-role key comes only from the environment (Render / GitHub secrets). Never commit it. */
export const CANONICAL_SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || "";

const LEGACY_FINAL_PROJECT_URL = "https://ghjlzrmuugquumqwlqgl.supabase.co";
const VERIFIED_SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZiY21qbWFrbHV5am5zbWlzb3RoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk1NjMyMzEsImV4cCI6MjEwNTEzOTIzMX0.3IhfF7HwHkbjCGhzsesrkVLr2zK9hxLDgqf04O6f74s";

export function resolveSupabaseConfig(options?: {
  publicUrl?: string;
  publicAnonKey?: string;
  serverUrl?: string;
  serverAnonKey?: string;
}) {
  // Auth key selection is kept explicit for Render deployments.
  const publicUrl = options?.publicUrl ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? CANONICAL_SUPABASE_URL;
  const publicAnonKey =
    options?.publicAnonKey ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? VERIFIED_SUPABASE_ANON_KEY;
  const serverUrl = options?.serverUrl ?? process.env.SUPABASE_URL ?? publicUrl;
  const serverAnonKey = options?.serverAnonKey ?? process.env.SUPABASE_ANON_KEY ?? publicAnonKey;

  const hasLegacyFinalProject =
    [publicUrl, serverUrl].some((value) => value === LEGACY_FINAL_PROJECT_URL) ||
    [publicAnonKey, serverAnonKey].some((value) => value?.includes("ghjlzrmuugquumqwlqgl") === true);

  if (hasLegacyFinalProject) {
    return {
      url: CANONICAL_SUPABASE_URL,
      anonKey: CANONICAL_SUPABASE_ANON_KEY,
      isLegacyFinalProject: true,
    };
  }

  return {
    url: publicUrl || serverUrl || CANONICAL_SUPABASE_URL,
    anonKey: publicAnonKey || serverAnonKey || CANONICAL_SUPABASE_ANON_KEY,
    isLegacyFinalProject: false,
  };
}
