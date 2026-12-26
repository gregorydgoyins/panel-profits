import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";

const getSessionUser = vi.hoisted(() => vi.fn());
const refresh = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/proxy", () => ({ getSessionUser, refreshSupabaseSession: refresh }));
import { proxy } from "@/proxy";

const req = (path: string, init: { cookie?: boolean; auth?: boolean } = {}) =>
  new NextRequest(`https://comicbookstockexchange.com${path}`, {
    headers: {
      ...(init.cookie ? { cookie: "sb-abc-auth-token=forged" } : {}),
      ...(init.auth ? { authorization: "Bearer secret" } : {}),
    },
  });

describe("members-only gate", () => {
  beforeEach(() => {
    getSessionUser.mockReset();
    refresh.mockReset();
    refresh.mockResolvedValue(NextResponse.next());
  });

  it("turns anonymous page requests away to /sign-in without touching Supabase", async () => {
    for (const p of ["/portfolio-audit", "/watchlist", "/screeners", "/bin-radar", "/account", "/admin/beta-feedback"]) {
      const res = await proxy(req(p));
      expect(res.status, p).toBe(307);
      expect(new URL(res.headers.get("location")!).pathname, p).toBe("/sign-in");
    }
    expect(getSessionUser).not.toHaveBeenCalled();
  });

  it("returns 401 JSON for anonymous API requests", async () => {
    for (const p of ["/api/comics/search", "/api/equity/1", "/api/news/ingest", "/api/mcp"]) {
      const res = await proxy(req(p));
      expect(res.status, p).toBe(401);
    }
  });

  it("keeps the public surface open with no session work", async () => {
    for (const p of ["/", "/wiki", "/wiki/abc", "/comics/1", "/equities", "/market", "/beta", "/book", "/book/ch-4", "/podcasts", "/donate", "/sign-in", "/sign-up", "/auth/callback", "/robots.txt",
      "/api/leads/submit", "/api/checkout/create-session"]) {
      const res = await proxy(req(p));
      expect(res.status, p).toBe(200);
    }
    expect(getSessionUser).not.toHaveBeenCalled();
  });

  it("lets machine callers with an Authorization header through to the route's own check", async () => {
    const res = await proxy(req("/api/cron/nightly-sync", { auth: true }));
    expect(res.status).toBe(200);
  });

  it("rejects a forged/expired auth cookie (session does not verify)", async () => {
    getSessionUser.mockResolvedValue({ response: NextResponse.next(), user: null });
    const res = await proxy(req("/account", { cookie: true }));
    expect(res.status).toBe(307);
    const api = await proxy(req("/api/comics/search", { cookie: true }));
    expect(api.status).toBe(401);
  });

  it("admits a verified user", async () => {
    getSessionUser.mockResolvedValue({ response: NextResponse.next(), user: { id: "u1" } });
    const res = await proxy(req("/account", { cookie: true }));
    expect(res.status).toBe(200);
  });

  it("keeps Sniper hard-disabled (410) unless SNIPER_ENABLED=true", async () => {
    for (const p of ["/sniper", "/api/sniper/status", "/api/cron/sniper-snapshot"]) {
      const res = await proxy(req(p, { cookie: true }));
      expect(res.status, p).toBe(410);
    }
  });

  it("permanently 301-redirects legacy panel-profits.onrender.com traffic to comicbookstockexchange.com", async () => {
    const legacyReq = new NextRequest("https://panel-profits.onrender.com/comics/FF001?tab=terminal", {
      headers: { host: "panel-profits.onrender.com" },
    });
    const res = await proxy(legacyReq);
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("https://comicbookstockexchange.com/comics/FF001?tab=terminal");
  });

  it("allows read-only GET /api/news and /api/youtube/search publicly while blocking POST /api/news", async () => {
    expect((await proxy(req("/api/news"))).status).toBe(200);
    expect((await proxy(req("/api/youtube/search?q=spider-man"))).status).toBe(200);
    const postNews = new NextRequest("https://comicbookstockexchange.com/api/news", { method: "POST" });
    expect((await proxy(postNews)).status).toBe(401);
  });
});
