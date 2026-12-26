import { afterEach, describe, expect, it } from "vitest";
import {
  CANONICAL_ORIGIN,
  getAuthOrigin,
  getAuthRedirectUrl,
  getSiteBaseUrl,
} from "@/lib/auth/origin";
import robots from "@/app/robots";
import sitemap, { generateSitemaps } from "@/app/sitemap";
import { GET as getSitemapIndex } from "@/app/sitemap.xml/route";

describe("Canonical Origin, Redirect & Sitemap Coverage", () => {
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const originalRenderUrl = process.env.RENDER_EXTERNAL_URL;

  afterEach(() => {
    if (originalSiteUrl === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
    }

    if (originalRenderUrl === undefined) {
      delete process.env.RENDER_EXTERNAL_URL;
    } else {
      process.env.RENDER_EXTERNAL_URL = originalRenderUrl;
    }
  });

  it("uses https://comicbookstockexchange.com as the canonical production origin", () => {
    expect(CANONICAL_ORIGIN).toBe("https://comicbookstockexchange.com");
    expect(getAuthOrigin()).toBe("https://comicbookstockexchange.com");
    expect(getAuthOrigin("https://panel-profits.onrender.com")).toBe(
      "https://comicbookstockexchange.com"
    );
    expect(getAuthOrigin("https://legacy-preview.vercel.app")).toBe(
      "https://comicbookstockexchange.com"
    );
  });

  it("preserves localhost and 127.0.0.1 origins for local development", () => {
    expect(getAuthOrigin("http://localhost:3000/")).toBe("http://localhost:3000");
    expect(getAuthOrigin("http://127.0.0.1:3000")).toBe("http://127.0.0.1:3000");
  });

  it("builds auth callback redirect URLs against the canonical origin", () => {
    expect(
      getAuthRedirectUrl("/auth/callback", "https://panel-profits.onrender.com")
    ).toBe("https://comicbookstockexchange.com/auth/callback");
    expect(getAuthRedirectUrl("auth/callback", "http://localhost:3000")).toBe(
      "http://localhost:3000/auth/callback"
    );
  });

  it("ignores RENDER_EXTERNAL_URL and onrender.com NEXT_PUBLIC_SITE_URL values", () => {
    process.env.RENDER_EXTERNAL_URL = "https://panel-profits.onrender.com";
    process.env.NEXT_PUBLIC_SITE_URL = "https://panel-profits.onrender.com";
    expect(getSiteBaseUrl()).toBe("https://comicbookstockexchange.com");

    process.env.NEXT_PUBLIC_SITE_URL = "https://comicbookstockexchange.com/";
    expect(getSiteBaseUrl()).toBe("https://comicbookstockexchange.com");
  });

  it("emits comicbookstockexchange.com across robots.txt and all 71 sitemap index entries", async () => {
    process.env.RENDER_EXTERNAL_URL = "https://panel-profits.onrender.com";
    delete process.env.NEXT_PUBLIC_SITE_URL;

    const robotsConfig = robots();
    expect(robotsConfig.sitemap).toBe("https://comicbookstockexchange.com/sitemap.xml");

    const sitemaps = await generateSitemaps();
    expect(sitemaps).toHaveLength(71);

    const response = await getSitemapIndex();
    const xml = await response.text();
    expect(xml).toContain("<loc>https://comicbookstockexchange.com/sitemap/0.xml</loc>");
    expect(xml).toContain("<loc>https://comicbookstockexchange.com/sitemap/35.xml</loc>");
    expect(xml).toContain("<loc>https://comicbookstockexchange.com/sitemap/58.xml</loc>");
    expect(xml).toContain("<loc>https://comicbookstockexchange.com/sitemap/70.xml</loc>");
    expect(xml).not.toContain("panel-profits.onrender.com");
  });

  it("includes core pages, learn classes, papers, wiki categories, firms, index contracts, and lexicon terms in sitemap 0", async () => {
    process.env.RENDER_EXTERNAL_URL = "https://panel-profits.onrender.com";
    delete process.env.NEXT_PUBLIC_SITE_URL;

    const entries = await sitemap({ id: 0 });
    const urls = new Set(entries.map((entry) => entry.url));

    expect(entries.length).toBeGreaterThan(5000);
    expect(urls.has("https://comicbookstockexchange.com/")).toBe(true);
    expect(urls.has("https://comicbookstockexchange.com/learn/nine-era-physical-survival")).toBe(true);
    expect(urls.has("https://comicbookstockexchange.com/learn/1")).toBe(true);
    expect(urls.has("https://comicbookstockexchange.com/learn/179")).toBe(true);
    expect(urls.has("https://comicbookstockexchange.com/research/papers/wp-2026-v5-supply")).toBe(true);
    expect(urls.has("https://comicbookstockexchange.com/wiki/category/marvel")).toBe(true);
    expect(urls.has("https://comicbookstockexchange.com/firms/arnveld")).toBe(true);
    expect(urls.has("https://comicbookstockexchange.com/equity/CE70")).toBe(true);
    expect(urls.has("https://comicbookstockexchange.com/lexicon/realized-gain-loss")).toBe(true);
    expect([...urls].some((u) => u.includes("onrender.com"))).toBe(false);
  });
});
