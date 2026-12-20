import { createClient } from "@supabase/supabase-js";
import { resolveSupabaseConfig, CANONICAL_SUPABASE_URL, CANONICAL_SUPABASE_ANON_KEY } from "@/lib/supabase/config";

const { url, anonKey } = resolveSupabaseConfig();

export function createAdminServerClient() {
  // Render has carried both server-only variable names during migration. Try
  // the current name first, then the legacy alias, before falling back to the
  // public read-only key if neither value is usable.
  const candidates = [process.env.SUPABASE_SERVICE_ROLE_KEY, process.env.SUPABASE_SERVICE_KEY];
  const effectiveKey = candidates.find(
    (key) => Boolean(key) && !key!.includes("ghjlzrmuugquumqwlqgl") && !key!.includes("[SENSITIVE]")
  ) ?? "";
  if (!effectiveKey) console.warn("[supabase] no valid server key found; using publishable key");
  const cleanKey = (effectiveKey || anonKey || CANONICAL_SUPABASE_ANON_KEY).trim().replace(/^["']|["']$/g, "");
  const cleanUrl = (url || CANONICAL_SUPABASE_URL).trim().replace(/^["']|["']$/g, "");
  return createClient(cleanUrl, cleanKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function createCleanReadOnlyServerClient() {
  return createAdminServerClient();
}

export function createPublicReadOnlyClient() {
  const cleanKey = (anonKey || CANONICAL_SUPABASE_ANON_KEY).trim().replace(/^["']|["']$/g, "");
  const cleanUrl = (url || CANONICAL_SUPABASE_URL).trim().replace(/^["']|["']$/g, "");
  return createClient(cleanUrl, cleanKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
