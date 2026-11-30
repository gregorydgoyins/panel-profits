import { describe, it, expect } from "vitest";
import { createClient } from "@supabase/supabase-js";

describe("Anonymous Row-Level Security Boundary", () => {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "https://vbcmjmakluyjnsmisoth.supabase.co";
  const supabaseAnonKey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    (process.env.SUPABASE_SERVICE_ROLE_KEY || "");

  it.skipIf(process.env.SKIP_LIVE_TESTS === "true")("denies anonymous access to private profiles", async () => {
    const anonClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    try {
      const { data, error } = await anonClient.from("profiles").select("*");
      expect(data === null || (Array.isArray(data) && data.length === 0)).toBe(true);
      if (error && error.code) {
        expect(error.code).toBe("42501");
      }
    } catch (e: any) {
      if (e.message?.includes("fetch failed") || e.code === "ENOTFOUND") {
        console.warn("Skipping RLS network test due to unreachable Supabase host");
        return;
      }
      throw e;
    }
  });

  it.skipIf(process.env.SKIP_LIVE_TESTS === "true")("denies anonymous access to private player alerts", async () => {
    const anonClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    try {
      const { data, error } = await anonClient.from("player_alerts").select("*");
      expect(data === null || (Array.isArray(data) && data.length === 0)).toBe(true);
      if (error && error.code) {
        expect(error.code).toBe("42501");
      }
    } catch (e: any) {
      if (e.message?.includes("fetch failed") || e.code === "ENOTFOUND") {
        console.warn("Skipping RLS network test due to unreachable Supabase host");
        return;
      }
      throw e;
    }
  });

  it.skipIf(process.env.SKIP_LIVE_TESTS === "true")("denies anonymous access to private player holdings", async () => {
    const anonClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    try {
      const { data, error } = await anonClient.from("player_holdings").select("*");
      expect(data === null || (Array.isArray(data) && data.length === 0)).toBe(true);
      if (error && error.code) {
        expect(error.code).toBe("42501");
      }
    } catch (e: any) {
      if (e.message?.includes("fetch failed") || e.code === "ENOTFOUND") {
        console.warn("Skipping RLS network test due to unreachable Supabase host");
        return;
      }
      throw e;
    }
  });

  it.skipIf(process.env.SKIP_LIVE_TESTS === "true")("denies anonymous access to private player points", async () => {
    const anonClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    try {
      const { data, error } = await anonClient.from("player_points").select("*");
      expect(data === null || (Array.isArray(data) && data.length === 0)).toBe(true);
      if (error && error.code) {
        expect(error.code).toBe("42501");
      }
    } catch (e: any) {
      if (e.message?.includes("fetch failed") || e.code === "ENOTFOUND") {
        console.warn("Skipping RLS network test due to unreachable Supabase host");
        return;
      }
      throw e;
    }
  });

  it.skipIf(process.env.SKIP_LIVE_TESTS === "true")("denies anonymous access to the catalog (members only)", async () => {
    const anonClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    try {
      const { data, error } = await anonClient.from("pp_series_rows_full").select("row_id, pp_series").limit(1);
      if (error && (error.message?.includes("fetch failed") || error.details?.includes("ENOTFOUND"))) {
        console.warn("Skipping RLS network test due to unreachable Supabase host");
        return;
      }
      // The catalog is members-only: the public key must get an error or zero rows, never data.
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    } catch (e: any) {
      if (e.message?.includes("fetch failed") || e.code === "ENOTFOUND") {
        console.warn("Skipping RLS network test due to unreachable Supabase host");
        return;
      }
      throw e;
    }
  });
});
