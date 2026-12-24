import type { MetadataRoute } from "next";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { isCollectedEditionRecord } from "@/lib/comics/display";

export const revalidate = 86400;

const PUBLIC_STATIC_ROUTES = [
  "/",
  "/equities",
  "/equity",
  "/market",
  "/comics",
  "/constellation",
  "/firms",
  "/battle",
  "/lexicon",
  "/research",
  "/research/archive",
  "/research/scholarly-papers",
  "/research/white-papers",
  "/news",
  "/newsroom",
  "/learn",
  "/book",
  "/beta",
  "/donate",
  "/podcasts",
  "/people",
  "/support",
  "/assets",
  "/analysis",
  "/analytics",
  "/telemetry",
  "/versus",
  "/video-archive",
  "/wiki",
  "/wiki/categories",
  "/wiki/creators",
  "/wiki/help",
  "/wiki/issues",
  "/wiki/terms",
  "/methodology",
  "/encyclopedia",
  "/learn/nine-era-physical-survival",
  "/learn/edition-channel-multipliers",
  "/learn/cgc-115-slot-census-matrix",
  "/learn/conditional-ev-grading-bmax",
  "/learn/portfolio-scarcity-scoring",
  "/learn/comic-equities-and-derivatives",
  "/learn/golden-atomic-age-attrition",
  "/learn/silver-bronze-structural-break",
  "/learn/copper-modern-sleepers",
  "/learn/cpv-and-specialty-inserts",
  "/learn/thin-market-microstructure",
  "/learn/epistemic-provenance-audit",
  "/research/papers/wp-2026-v5-supply",
  "/research/papers/sp-2026-v5-census",
  "/research/papers/wp-2026-21m",
  "/research/papers/wp-2026-01",
  "/research/papers/wp-2026-02",
  "/research/papers/sp-2026-01",
  "/research/papers/sp-2026-02",
];

const MARKET_HUB_SLUGS = [
  "copper-age-keys",
  "silver-age-keys",
  "bronze-age-keys",
  "canadian-price-variants",
  "raw-grading-arbitrage",
  "low-yield-modern-sleepers",
];

const CHUNK_SIZE = 10000;
const PAGE_SIZE = 1000;

function resolveRenderBaseUrl(): string {
  const envSite = process.env.NEXT_PUBLIC_SITE_URL?.includes("onrender.com")
    ? process.env.NEXT_PUBLIC_SITE_URL
    : undefined;
  return (
    process.env.RENDER_EXTERNAL_URL ||
    envSite ||
    "https://panel-profits.onrender.com"
  ).replace(/\/$/, "");
}

export async function generateSitemaps() {
  // id: 0 = core & market hubs; id: 1..35 = 35 x 10,000 issue chunks covering all 341,596 issues
  return Array.from({ length: 36 }, (_, i) => ({ id: i }));
}

export default async function sitemap(props: {
  id: Promise<number | string> | number | string;
}): Promise<MetadataRoute.Sitemap> {
  const baseUrl = resolveRenderBaseUrl();
  const resolvedId = Number(await props.id);

  if (resolvedId === 0) {
    const now = new Date();
    const coreUrls: MetadataRoute.Sitemap = PUBLIC_STATIC_ROUTES.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: route === "/" ? 1.0 : 0.9,
    }));

    for (const slug of MARKET_HUB_SLUGS) {
      coreUrls.push({
        url: `${baseUrl}/market/${slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.9,
      });
    }
    return coreUrls;
  }

  const supabase = createAdminServerClient();
  const chunkStart = (resolvedId - 1) * CHUNK_SIZE;
  const chunkEnd = resolvedId * CHUNK_SIZE - 1;
  const entries: MetadataRoute.Sitemap = [];

  const offsets: number[] = [];
  for (let start = chunkStart; start <= chunkEnd; start += PAGE_SIZE) {
    offsets.push(start);
  }

  const pages = await Promise.all(
    offsets.map((start) =>
      supabase
        .from("panel_profits_supply_model_v5")
        .select("issue_id, gross_printed, issue_number, variant")
        .not("issue_number", "is", null)
        .order("publication_year", { ascending: true })
        .order("issue_id", { ascending: true })
        .range(start, Math.min(start + PAGE_SIZE - 1, chunkEnd))
    )
  );

  for (const page of pages) {
    if (page.error || !page.data || page.data.length === 0) {
      break;
    }
    for (const row of page.data) {
      if (isCollectedEditionRecord(row)) continue;
      entries.push({
        url: `${baseUrl}/comics/${row.issue_id}`,
        changeFrequency: "weekly",
        priority: row.gross_printed !== null ? 0.8 : 0.7,
      });
    }
  }

  return entries;
}
