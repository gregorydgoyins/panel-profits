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

interface AuditResult {
  category: string;
  name: string;
  passed: boolean;
  detail: string;
}

const results: AuditResult[] = [];

function record(category: string, name: string, passed: boolean, detail: string) {
  results.push({ category, name, passed, detail });
  console.log(`[${passed ? "PASS" : "FAIL"}] [${category}] ${name}: ${detail}`);
}

const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36";

async function main() {
  const baseUrl = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3099";
  const supaUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    "";

  // 1. Public routes (200 OK without runtime crash)
  const publicRoutes = [
    "/",
    "/equities",
    "/market",
    "/market/copper-age-keys",
    "/comics",
    "/comics/4991236",
    "/constellation",
    "/firms",
    "/battle",
    "/lexicon",
    "/research",
    "/news",
    "/learn",
    "/book",
    "/beta",
    "/donate",
    "/wiki",
    "/robots.txt",
    "/sitemap.xml",
    "/sitemap/0.xml",
  ];

  for (let i = 0; i < publicRoutes.length; i += 1) {
    const route = publicRoutes[i];
    try {
      const resp = await fetch(`${baseUrl}${route}`, {
        headers: {
          "User-Agent": BROWSER_UA,
          "x-forwarded-for": `198.51.100.${(i % 200) + 1}`,
        },
        redirect: "manual",
      });
      const text = await resp.text();
      const hasErrorOverlay =
        text.includes("Application error: a server-side exception") ||
        text.includes("__next_error__");
      const ok = resp.status === 200 && !hasErrorOverlay;
      record("PUBLIC_ROUTE", route, ok, `status=${resp.status}, bytes=${text.length}`);
    } catch (e) {
      record("PUBLIC_ROUTE", route, false, e instanceof Error ? e.message : String(e));
    }
  }

  // 2. Protected / Admin routes (must redirect 307 to /sign-in when unauthenticated)
  const protectedRoutes = [
    "/admin/gpa-matches",
    "/admin/nightly-report",
    "/account",
    "/portfolio-audit",
    "/watchlist",
    "/screeners",
    "/bin-radar",
    "/collection",
    "/diary",
  ];

  for (const route of protectedRoutes) {
    try {
      const resp = await fetch(`${baseUrl}${route}`, {
        headers: { "User-Agent": BROWSER_UA },
        redirect: "manual",
      });
      const loc = resp.headers.get("location") || "";
      const ok =
        (resp.status === 307 || resp.status === 302) && loc.includes("/sign-in");
      record(
        "PROTECTED_ROUTE",
        route,
        ok,
        `status=${resp.status}, location=${loc || "none"}`
      );
    } catch (e) {
      record("PROTECTED_ROUTE", route, false, e instanceof Error ? e.message : String(e));
    }
  }

  // 3. API Auth & Bot UA Filtering
  const authApis = [
    { path: "/api/cron/watchlist-alerts", method: "GET" },
    { path: "/api/supply/bin-radar", method: "GET" },
    { path: "/api/supply/portfolio-audit", method: "POST" },
    { path: "/api/supply/watchlist", method: "GET" },
  ];

  for (const api of authApis) {
    const resp = await fetch(`${baseUrl}${api.path}`, {
      method: api.method,
      headers: { "User-Agent": BROWSER_UA },
    });
    record(
      "API_AUTH",
      `${api.method} ${api.path} (unauthenticated)`,
      resp.status === 401,
      `status=${resp.status}`
    );
  }

  for (const badUa of ["python-requests/2.31.0", "curl/8.1.2", "Scrapy/2.11.0"]) {
    const resp = await fetch(`${baseUrl}/comics/4991236`, {
      headers: { "User-Agent": badUa },
    });
    record(
      "BOT_FILTER",
      `Blocked UA ${badUa} on /comics/4991236`,
      resp.status === 403,
      `status=${resp.status}`
    );
  }

  const googleResp = await fetch(`${baseUrl}/comics/4991236`, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    },
  });
  record(
    "BOT_ALLOW",
    "Googlebot on /comics/4991236",
    googleResp.status === 200,
    `status=${googleResp.status}`
  );

  // 4. Rate Limiter (20 req/min on /api/og/*)
  let hit429 = false;
  let retryAfter = "";
  for (let i = 0; i < 23; i += 1) {
    const r = await fetch(`${baseUrl}/api/og/issue/4991236`, {
      headers: {
        "User-Agent": BROWSER_UA,
        "x-forwarded-for": "203.0.113.77",
      },
    });
    if (r.status === 429) {
      hit429 = true;
      retryAfter = r.headers.get("retry-after") || "";
      break;
    }
  }
  record(
    "RATE_LIMIT",
    "20 req/min burst on /api/og/issue/4991236",
    hit429 && Number(retryAfter) > 0,
    `triggered_429=${hit429}, retry_after=${retryAfter}s`
  );

  // 5. Security Headers Check
  const hdrResp = await fetch(`${baseUrl}/`, { headers: { "User-Agent": BROWSER_UA } });
  const requiredHeaders = [
    { k: "strict-transport-security", expect: "max-age=63072000" },
    { k: "x-frame-options", expect: "DENY" },
    { k: "x-content-type-options", expect: "nosniff" },
    { k: "referrer-policy", expect: "strict-origin-when-cross-origin" },
    { k: "permissions-policy", expect: "camera=()" },
  ];
  for (const h of requiredHeaders) {
    const val = hdrResp.headers.get(h.k) || "";
    record(
      "SEC_HEADER",
      h.k,
      val.toLowerCase().includes(h.expect.toLowerCase()),
      val || "MISSING"
    );
  }

  // 6. Supabase anon key penetration test
  if (supaUrl && anonKey) {
    const anonClient = createClient(supaUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const proprietaryTables = [
      "panel_profits_supply_model_v5",
      "panel_profits_cgc_115_slots_v5",
      "panel_profits_import_manifests_v5",
      "panel_profits_scarcity_roi_mv5",
      "ppcf_canonical_comics",
      "ppcf_price_observations",
      "monthly_timeline_observations",
      "pp_series_rows_full",
      "cgc_grade_rarity_signals_v1",
      "cgc_print_run_estimates_v1",
      "rail_books",
      "cbse_vault_supply_evidence",
      "comics_market",
      "catalog_comics",
      "user_issue_watchlists",
    ];
    for (const tbl of proprietaryTables) {
      const { data, error } = await anonClient.from(tbl).select("*").limit(1);
      const blocked = Boolean(error) || !data || data.length === 0;
      record(
        "SUPABASE_ANON_PENTEST",
        tbl,
        blocked,
        error ? `Blocked (${error.code || error.message})` : `rows=${data?.length ?? 0}`
      );
    }
  }

  const total = results.length;
  const passed = results.filter((r) => r.passed).length;
  console.log(`\n=== FULL SITE SECURITY AUDIT: ${passed}/${total} PASSED ===`);
  if (passed !== total) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("Fatal audit error:", err);
  process.exit(1);
});
