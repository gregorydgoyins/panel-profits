import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser, refreshSupabaseSession } from "@/lib/supabase/proxy";
import { isAdminEmail } from "@/lib/auth/admin";

/**
 * The product is members-only. Everything requires a verified account EXCEPT the marketing/public surface below.
 * Unauthenticated requests are turned away here, before any page renders or any database query runs.
 */
const PUBLIC_STANDALONE = [
  "/beta",
  "/donate",
  "/book",
  "/podcasts",
  "/book-pages",
  "/brand",
  "/images",
  "/comics",
  "/catalog",
  "/market",
  "/markets",
  "/equities",
  "/equity",
  "/constellation",
  "/firms",
  "/battle",
  "/lexicon",
  "/research",
  "/news",
  "/newsroom",
  "/learn",
  "/people",
  "/support",
  "/assets",
  "/analysis",
  "/analytics",
  "/telemetry",
  "/versus",
  "/video-archive",
  "/wiki",
  "/methodology",
  "/encyclopedia",
];
const PUBLIC_AUTH_FLOW = ["/sign-in", "/sign-up", "/waitlist", "/auth"];
const PUBLIC_LEAD = ["/"];
const PUBLIC_EXACT = ["/robots.txt", "/favicon.ico", "/manifest.webmanifest", "/sw.js", "/sitemap.xml"];
// Forms and callbacks that must work without a session. Everything else under /api needs a session or its own Authorization header.
const PUBLIC_API = [
  "/api/leads/submit",
  "/api/checkout/create-session",
  "/api/stripe",
  "/api/public",
  // Public shareable OpenGraph social trading cards for social crawlers
  "/api/og",
  // Single-issue supply tear sheet endpoint (used on public /comics/[id] pages)
  "/api/supply/tear-sheet",
  // The public homepage's asset-market rail is read-only and must hydrate
  // for anonymous visitors. Mutating asset routes remain protected below.
  "/api/asset/ticker",
  // The public homepage's equity rail is also a read-only catalog surface.
  "/api/equity/ticker",
];

const BLOCKED_SCRAPER_UAS = [
  "python-requests",
  "curl/",
  "scrapy",
  "wget",
  "go-http-client",
];

const ALLOWED_SEARCH_BOTS = ["googlebot", "bingbot", "slurp", "duckduckbot"];

// In-memory sliding-window IP rate limiter (per-minute timestamps)
const rateWindowMap = new Map<string, number[]>();

function checkRateLimit(
  ip: string,
  bucket: string,
  limitPerMin: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowMs = 60_000;
  const key = `${bucket}:${ip}`;
  const existing = rateWindowMap.get(key) || [];
  const recent = existing.filter((ts) => now - ts < windowMs);

  if (recent.length >= limitPerMin) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateWindowMap.set(key, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  rateWindowMap.set(key, recent);

  // Prevent unbounded map growth
  if (rateWindowMap.size > 10_000) {
    for (const [k, vals] of rateWindowMap.entries()) {
      if (vals.length === 0 || now - vals[vals.length - 1] >= windowMs) {
        rateWindowMap.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

function getClientIp(request: NextRequest): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

const under = (path: string, bases: string[]) => bases.some((b) => path === b || path.startsWith(b + "/"));

export async function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  const path = request.nextUrl.pathname;
  requestHeaders.set("x-panel-profits-path", path);

  // Permanently redirect legacy Render hostnames to canonical comicbookstockexchange.com (SEO dedup)
  const rawHost =
    (request.headers.get("x-forwarded-host") || request.headers.get("host") || request.nextUrl.host || "")
      .split(",")[0]
      .trim()
      .split(":")[0]
      .toLowerCase();
  if (rawHost.endsWith(".onrender.com") && !path.startsWith("/api/cron/")) {
    const canonical = new URL(path + request.nextUrl.search, "https://comicbookstockexchange.com");
    return NextResponse.redirect(canonical, 301);
  }

  const ua = (request.headers.get("user-agent") || "").toLowerCase();
  const isSearchBot = ALLOWED_SEARCH_BOTS.some((b) => ua.includes(b));
  const isCronRoute = path.startsWith("/api/cron/");
  const isPrefetch =
    request.headers.get("next-router-prefetch") === "1" ||
    request.headers.get("purpose") === "prefetch";
  const isProtectedSurface =
    under(path, ["/comics"]) || under(path, ["/api"]);
  const hasAuthCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));

  // Block aggressive headless scraper User-Agents across /comics/* and /api/* (excluding /api/cron/* which verifies CRON_SECRET)
  if (
    isProtectedSurface &&
    !isSearchBot &&
    !isCronRoute &&
    !ua.includes("render-cron-job") &&
    BLOCKED_SCRAPER_UAS.some((bad) => ua.includes(bad))
  ) {
    return NextResponse.json(
      { error: "Automated scraping is not permitted" },
      { status: 403 }
    );
  }

  // Sliding-window rate limiting: skip Next.js router prefetches so normal scrolling doesn't self-DDoS with 429s
  if (!isSearchBot && !isPrefetch) {
    const ip = getClientIp(request);
    if (under(path, ["/api/og"])) {
      const rl = checkRateLimit(ip, "og", 30);
      if (!rl.allowed) {
        return NextResponse.json(
          { error: "Rate limit exceeded" },
          { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
        );
      }
    } else if (isProtectedSurface) {
      const rl = hasAuthCookie
        ? checkRateLimit(ip, "api_comics_auth", 600)
        : checkRateLimit(ip, "api_comics", 240);
      if (!rl.allowed) {
        return NextResponse.json(
          { error: "Rate limit exceeded" },
          { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
        );
      }
    }
  }

  // Sniper is an unfinished test: hard-disabled everywhere (pages, API, cron) unless explicitly re-enabled.
  if (
    process.env.SNIPER_ENABLED !== "true" &&
    (path === "/sniper" || path.startsWith("/sniper/") || path.startsWith("/api/sniper") || path.startsWith("/api/cron/sniper"))
  ) {
    return NextResponse.json({ error: "Sniper is disabled" }, { status: 410 });
  }

  // Read-only public feeds embedded inside public /comics/[id] pages
  const isPublicReadOnlyApi =
    request.method === "GET" &&
    (path === "/api/news" || path === "/api/youtube/search");

  // Public marketing, SEO catalog, & crawler surface: no session work at all.
  if (
    PUBLIC_LEAD.includes(path) ||
    under(path, PUBLIC_STANDALONE) ||
    PUBLIC_EXACT.includes(path) ||
    path.startsWith("/sitemap/") ||
    /^\/google[a-zA-Z0-9]+\.html$/.test(path) ||
    under(path, PUBLIC_API) ||
    isPublicReadOnlyApi
  ) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // Sign-in / sign-up / OAuth callback: public, but keep an existing session fresh.
  if (under(path, PUBLIC_AUTH_FLOW)) {
    if (!hasAuthCookie) return NextResponse.next({ request: { headers: requestHeaders } });
    return refreshSupabaseSession(request);
  }

  const isApi = path === "/api" || path.startsWith("/api/");

  // Machine callers (cron, ingestion, MCP, webhooks) carry their own Authorization header, which each route verifies itself.
  if (isApi && request.headers.get("authorization")) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const turnAway = () => {
    if (isApi) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.search = "";
    url.searchParams.set("next", path + request.nextUrl.search);
    return NextResponse.redirect(url);
  };

  if (!hasAuthCookie) return turnAway();

  const { response, user } = await getSessionUser(request, requestHeaders);
  if (!user) return turnAway();

  if (path === "/admin" || path.startsWith("/admin/")) {
    if (!isAdminEmail(user.email)) {
      const url = request.nextUrl.clone();
      url.pathname = "/sign-in";
      url.search = "";
      url.searchParams.set("error", "Admin access is not enabled for this account.");
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff|woff2|ttf|otf|ico|mp4|m4a|mp3|webm)$).*)",
  ],
};
