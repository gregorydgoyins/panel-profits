import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const idx = line.indexOf("=");
    const k = line.slice(0, idx).trim();
    const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (k && !process.env[k]) process.env[k] = v;
  }
}

loadEnvLocal();

interface CheckResult {
  name: string;
  passed: boolean;
  detail: string;
}

const results: CheckResult[] = [];

function record(name: string, passed: boolean, detail: string) {
  results.push({ name, passed, detail });
  const icon = passed ? "PASS" : "FAIL";
  console.log(`[${icon}] ${name}: ${detail}`);
}

async function main() {
  const supaUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supaKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
  if (!supaUrl || !supaKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  }

  const supabase = createClient(supaUrl, supaKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const baseUrl = process.env.BETA_BASE_URL || "http://127.0.0.1:3099";

  // 1. Query 3 flagship issues in panel_profits_scarcity_roi_mv5
  const flagshipSpecs = [
    { label: "Amazing Spider-Man #252 (1984)", seriesLike: "%Amazing Spider-Man%", issue: "252", year: 1984 },
    { label: "Invincible #1 (2003)", seriesLike: "%Invincible%", issue: "1", year: 2003 },
    { label: "Action Comics #1 (1938)", seriesLike: "%Action Comics%", issue: "1", year: 1938 },
  ];

  const flagshipIds: Record<string, string> = {};

  for (const spec of flagshipSpecs) {
    const { data, error } = await supabase
      .from("panel_profits_scarcity_roi_mv5")
      .select("issue_id, series, issue_number, publication_year, era_name, edition_scope, avg_cgc_98_price")
      .ilike("series", spec.seriesLike)
      .eq("issue_number", spec.issue)
      .eq("publication_year", spec.year)
      .order("avg_cgc_98_price", { ascending: false, nullsFirst: false })
      .limit(1);

    if (error || !data || data.length === 0) {
      record(`MV5 Lookup: ${spec.label}`, false, error?.message || "No matching row found");
      continue;
    }
    const row = data[0];
    flagshipIds[spec.label] = row.issue_id;
    record(
      `MV5 Lookup: ${spec.label}`,
      true,
      `issue_id=${row.issue_id} (${row.series} #${row.issue_number}, ${row.era_name}, ${row.edition_scope})`
    );
  }

  // 2. Test Tear Sheet, EV Simulator, and Timeline RPCs on each found flagship issue
  for (const [label, issueId] of Object.entries(flagshipIds)) {
    const { data: tsData, error: tsErr } = await supabase.rpc(
      "get_issue_supply_tear_sheet",
      { p_issue_id: issueId }
    );
    const tsPayload = Array.isArray(tsData) ? tsData[0] : tsData;
    const tsOk =
      !tsErr &&
      tsPayload &&
      tsPayload.found === true &&
      Array.isArray(tsPayload.cgc_115_slots) &&
      tsPayload.cgc_115_slots.length > 0;
    record(
      `RPC get_issue_supply_tear_sheet (${label})`,
      Boolean(tsOk),
      tsErr
        ? `SQL Error ${tsErr.code || ""}: ${tsErr.message}`
        : `found=${tsPayload?.found}, slots=${tsPayload?.cgc_115_slots?.length ?? 0}`
    );

    const { data: evData, error: evErr } = await supabase.rpc(
      "simulate_cgc_grading_ev",
      { p_issue_id: issueId, p_raw_cost_usd: 150, p_grading_fee_usd: 45 }
    );
    const evOk =
      !evErr &&
      evData &&
      (evData.found === false ||
        (Number.isFinite(evData.simulation_results?.expected_slab_value_usd) &&
          Number.isFinite(evData.simulation_results?.expected_net_profit_usd)));
    record(
      `RPC simulate_cgc_grading_ev (${label})`,
      Boolean(evOk),
      evErr
        ? evErr.message
        : evData?.found
          ? `EV=$${evData.simulation_results.expected_slab_value_usd}, Net=$${evData.simulation_results.expected_net_profit_usd}`
          : "found=false (no 9.8 comp benchmark)"
    );

    const { data: tlData, error: tlErr } = await supabase.rpc(
      "get_issue_price_vs_census_timeline",
      { p_issue_id: issueId }
    );
    const tlOk = !tlErr && tlData && tlData.found === true && Array.isArray(tlData.timeline);
    record(
      `RPC get_issue_price_vs_census_timeline (${label})`,
      Boolean(tlOk),
      tlErr ? tlErr.message : `found=${tlData?.found}, months=${tlData?.timeline?.length ?? 0}`
    );
  }

  // 3. Test all 4 Market Screener RPCs with p_limit = 5
  const screeners = [
    { name: "screen_grading_arbitrage", args: { p_limit: 5 } },
    { name: "screen_edition_mispricings", args: { p_limit: 5 } },
    { name: "screen_condition_sleepers", args: { p_limit: 5 } },
    { name: "screen_cross_era_index", args: { p_limit: 5 } },
  ];

  for (const scr of screeners) {
    const { data, error } = await supabase.rpc(scr.name, scr.args);
    const ok = !error && Array.isArray(data) && data.length === 5;
    record(
      `RPC ${scr.name} (p_limit=5)`,
      Boolean(ok),
      error ? error.message : `rows=${Array.isArray(data) ? data.length : 0}`
    );
  }

  // 4. Frontend & API Route HTTP Smoke Tests
  const asm252Id = flagshipIds["Amazing Spider-Man #252 (1984)"] || "2386994";
  const projectRef = new URL(supaUrl).hostname.split(".")[0];
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    supaKey;

  let testUserId: string | null = null;
  let authCookieHeader = "";

  try {
    const email = `beta-test-${Date.now()}@comicbookstockexchange.com`;
    const password = `BetaTest!${Date.now()}`;
    const { data: created } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    testUserId = created?.user?.id || null;

    if (testUserId) {
      const anonClient = createClient(supaUrl, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data: signInData } = await anonClient.auth.signInWithPassword({
        email,
        password,
      });
      if (signInData?.session) {
        const cookieVal = encodeURIComponent(
          JSON.stringify(signInData.session)
        );
        authCookieHeader = `sb-${projectRef}-auth-token=${cookieVal}`;
      }
    }

    const htmlRoutes = [
      { path: `/comics/${asm252Id}`, expectText: "Amazing Spider-Man" },
      { path: "/screeners", expectText: "Market Supply Screeners" },
      { path: "/bin-radar", expectText: "Show &amp; Bin Radar" },
      { path: "/portfolio-audit", expectText: "Collector Portfolio Scarcity Audit" },
      { path: "/watchlist", expectText: "Personal Watchlist" },
    ];

    for (const route of htmlRoutes) {
      try {
        const resp = await fetch(`${baseUrl}${route.path}`, {
          headers: authCookieHeader ? { Cookie: authCookieHeader } : undefined,
          redirect: "manual",
        });
        const body = await resp.text();
        const ok =
          resp.status === 200 &&
          (!route.expectText ||
            body.includes(route.expectText) ||
            body.includes("Show & Bin Radar"));
        record(
          `HTTP ${route.path}`,
          ok,
          `status=${resp.status}, bytes=${body.length}`
        );
      } catch (e) {
        record(`HTTP ${route.path}`, false, e instanceof Error ? e.message : String(e));
      }
    }
  } finally {
    if (testUserId) {
      await supabase.auth.admin.deleteUser(testUserId).catch(() => {});
    }
  }

  // OG Image route
  try {
    const ogResp = await fetch(`${baseUrl}/api/og/issue/${asm252Id}`);
    const ct = ogResp.headers.get("content-type") || "";
    const buf = await ogResp.arrayBuffer();
    const ok = ogResp.status === 200 && ct.includes("image/png") && buf.byteLength > 1000;
    record(
      `HTTP /api/og/issue/${asm252Id}`,
      ok,
      `status=${ogResp.status}, content-type=${ct}, bytes=${buf.byteLength}`
    );
  } catch (e) {
    record(`HTTP /api/og/issue/${asm252Id}`, false, e instanceof Error ? e.message : String(e));
  }

  // Cron route without auth -> 401; with auth -> 200
  const cronSecret = process.env.CRON_SECRET || "";
  try {
    const unauth = await fetch(`${baseUrl}/api/cron/watchlist-alerts`);
    record(
      "HTTP /api/cron/watchlist-alerts (unauthenticated)",
      unauth.status === 401,
      `status=${unauth.status}`
    );
  } catch (e) {
    record(
      "HTTP /api/cron/watchlist-alerts (unauthenticated)",
      false,
      e instanceof Error ? e.message : String(e)
    );
  }

  try {
    const auth = await fetch(`${baseUrl}/api/cron/watchlist-alerts`, {
      headers: { Authorization: `Bearer ${cronSecret}` },
    });
    const json = (await auth.json().catch(() => ({}))) as { ok?: boolean; triggered_count?: number };
    record(
      "HTTP /api/cron/watchlist-alerts (authorized)",
      auth.status === 200 && json.ok === true,
      `status=${auth.status}, triggered=${json.triggered_count ?? "?"}`
    );
  } catch (e) {
    record(
      "HTTP /api/cron/watchlist-alerts (authorized)",
      false,
      e instanceof Error ? e.message : String(e)
    );
  }

  const passedCount = results.filter((r) => r.passed).length;
  console.log(`\n=== BETA SCORECARD: ${passedCount}/${results.length} PASSED ===`);
  if (passedCount !== results.length) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("Fatal beta test error:", err);
  process.exit(1);
});
