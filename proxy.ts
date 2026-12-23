import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser, refreshSupabaseSession } from "@/lib/supabase/proxy";
import { isAdminEmail } from "@/lib/auth/admin";

/**
 * The product is members-only. Everything requires a verified account EXCEPT the marketing/public surface below.
 * Unauthenticated requests are turned away here, before any page renders or any database query runs.
 */
const PUBLIC_STANDALONE = ["/beta", "/donate", "/book", "/podcasts", "/book-pages", "/brand", "/images", "/comics", "/market"];
const PUBLIC_AUTH_FLOW = ["/sign-in", "/sign-up", "/waitlist", "/auth"];
const PUBLIC_LEAD = ["/"];
const PUBLIC_EXACT = ["/robots.txt", "/favicon.ico", "/manifest.webmanifest", "/sitemap.xml"];
// Forms and callbacks that must work without a session. Everything else under /api needs a session or its own Authorization header.
const PUBLIC_API = [
  "/api/leads/submit",
  "/api/checkout/create-session",
  // Public shareable OpenGraph social trading cards for social crawlers
  "/api/og",
  // The public homepage's asset-market rail is read-only and must hydrate
  // for anonymous visitors. Mutating asset routes remain protected below.
  "/api/asset/ticker",
  // The public homepage's equity rail is also a read-only catalog surface.
  "/api/equity/ticker",
];

const under = (path: string, bases: string[]) => bases.some((b) => path === b || path.startsWith(b + "/"));

export async function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  const path = request.nextUrl.pathname;
  requestHeaders.set("x-panel-profits-path", path);

  // Sniper is an unfinished test: hard-disabled everywhere (pages, API, cron) unless explicitly re-enabled.
  if (
    process.env.SNIPER_ENABLED !== "true" &&
    (path === "/sniper" || path.startsWith("/sniper/") || path.startsWith("/api/sniper") || path.startsWith("/api/cron/sniper"))
  ) {
    return NextResponse.json({ error: "Sniper is disabled" }, { status: 410 });
  }

  // Public marketing, SEO catalog, & crawler surface: no session work at all.
  if (
    PUBLIC_LEAD.includes(path) ||
    under(path, PUBLIC_STANDALONE) ||
    PUBLIC_EXACT.includes(path) ||
    path.startsWith("/sitemap/") ||
    /^\/google[a-zA-Z0-9]+\.html$/.test(path) ||
    under(path, PUBLIC_API)
  ) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const hasAuthCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));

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
