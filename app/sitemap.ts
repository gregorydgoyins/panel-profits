import type { MetadataRoute } from "next";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { isCollectedEditionRecord } from "@/lib/comics/display";
import { getSiteBaseUrl } from "@/lib/auth/origin";
import { FLAGSHIP_QUANT_MODULES } from "@/lib/learn/curriculum";
import { RESEARCH_PAPERS_REGISTRY } from "@/lib/research/papers";
import { wikiCategories } from "@/lib/wiki/structure";
import { getAllCbrSlugs } from "@/lib/lexicon/cbr-lexicon";
import { FIRM_SLUGS } from "@/lib/panel-profits/queries";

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
];

const MARKET_HUB_SLUGS = [
  "copper-age-keys",
  "silver-age-keys",
  "bronze-age-keys",
  "canadian-price-variants",
  "raw-grading-arbitrage",
  "low-yield-modern-sleepers",
];

const DEFAULT_INDEX_CODES = ["CE70", "PPIX100", "PPIX_COMPOSITE"];
const DEFAULT_COURSE_COUNT = 179;

const CHUNK_SIZE = 10000;
const PAGE_SIZE = 1000;

// Sitemap index partitioning (71 sitemaps total: 0..70):
// - id 0:      Core pages, market hubs, learn curriculum & 179 classes, research papers,
//              wiki categories, firms, index contracts, and all 4,766 lexicon terms
// - id 1..35:  35 x 10,000 comic issues (/comics/[issue_id], ~341,596 issues)
// - id 36..58: 23 x 10,000 wiki lore entries (/wiki/entry/[slug], ~224,230 entries)
// - id 59..70: 12 x 10,000 GCD comic creators (/wiki/creators/[id], ~113,499 creators)
const ISSUE_START_ID = 1;
const ISSUE_CHUNK_COUNT = 35;
const WIKI_START_ID = ISSUE_START_ID + ISSUE_CHUNK_COUNT; // 36
const WIKI_CHUNK_COUNT = 23;
const CREATOR_START_ID = WIKI_START_ID + WIKI_CHUNK_COUNT; // 59
const CREATOR_CHUNK_COUNT = 12;
const TOTAL_SITEMAP_COUNT = CREATOR_START_ID + CREATOR_CHUNK_COUNT; // 71

function buildOffsets(chunkIndex: number): { offsets: number[]; chunkEnd: number } {
  const chunkStart = chunkIndex * CHUNK_SIZE;
  const chunkEnd = (chunkIndex + 1) * CHUNK_SIZE - 1;
  const offsets: number[] = [];
  for (let start = chunkStart; start <= chunkEnd; start += PAGE_SIZE) {
    offsets.push(start);
  }
  return { offsets, chunkEnd };
}

export async function generateSitemaps() {
  return Array.from({ length: TOTAL_SITEMAP_COUNT }, (_, i) => ({ id: i }));
}

export default async function sitemap(props: {
  id: Promise<number | string> | number | string;
}): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteBaseUrl();
  const resolvedId = Number(await props.id);

  if (resolvedId === 0) {
    const now = new Date();
    const coreUrls: MetadataRoute.Sitemap = [];
    const seen = new Set<string>();

    const pushUrl = (
      path: string,
      changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
      priority: number
    ) => {
      const url = `${baseUrl}${path}`;
      if (seen.has(url)) return;
      seen.add(url);
      coreUrls.push({ url, lastModified: now, changeFrequency, priority });
    };

    for (const route of PUBLIC_STATIC_ROUTES) {
      pushUrl(route, "daily", route === "/" ? 1.0 : 0.9);
    }

    for (const slug of MARKET_HUB_SLUGS) {
      pushUrl(`/market/${slug}`, "daily", 0.9);
    }

    for (const mod of FLAGSHIP_QUANT_MODULES) {
      pushUrl(`/learn/${mod.slug}`, "weekly", 0.85);
    }

    for (const paper of RESEARCH_PAPERS_REGISTRY) {
      pushUrl(`/research/papers/${paper.id}`, "weekly", 0.85);
    }

    for (const category of Object.keys(wikiCategories)) {
      pushUrl(`/wiki/category/${category}`, "weekly", 0.8);
    }

    for (const firmId of FIRM_SLUGS) {
      pushUrl(`/firms/${firmId}`, "weekly", 0.8);
    }

    // Dynamic course IDs (1..179) and index contracts from Supabase with safe fallbacks
    let courseIds: number[] = Array.from({ length: DEFAULT_COURSE_COUNT }, (_, i) => i + 1);
    let indexCodes: string[] = [...DEFAULT_INDEX_CODES];

    try {
      const supabase = createAdminServerClient();
      const [coursesRes, indicesRes] = await Promise.all([
        supabase
          .from("certification_courses")
          .select("course_id")
          .order("course_id", { ascending: true })
          .limit(1000),
        supabase
          .from("recovered_index_contracts")
          .select("index_code")
          .order("index_code", { ascending: true })
          .limit(200),
      ]);

      if (!coursesRes.error && coursesRes.data && coursesRes.data.length > 0) {
        courseIds = coursesRes.data.map((r) => Number(r.course_id)).filter(Number.isFinite);
      }
      if (!indicesRes.error && indicesRes.data && indicesRes.data.length > 0) {
        indexCodes = indicesRes.data
          .map((r) => String(r.index_code || "").trim())
          .filter(Boolean);
      }
    } catch {
      // Fall back to canonical course IDs and index contracts when DB env is absent
    }

    for (const code of indexCodes) {
      pushUrl(`/equity/${encodeURIComponent(code)}`, "daily", 0.9);
    }

    for (const courseId of courseIds) {
      pushUrl(`/learn/${courseId}`, "weekly", 0.8);
    }

    for (const slug of getAllCbrSlugs()) {
      pushUrl(`/lexicon/${encodeURIComponent(slug)}`, "monthly", 0.7);
    }

    return coreUrls;
  }

  const supabase = createAdminServerClient();

  // 1..35: Comic issues (/comics/[issue_id])
  if (resolvedId >= ISSUE_START_ID && resolvedId < WIKI_START_ID) {
    const chunkIndex = resolvedId - ISSUE_START_ID;
    const { offsets, chunkEnd } = buildOffsets(chunkIndex);
    const entries: MetadataRoute.Sitemap = [];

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

  // 36..58: Wiki lore entries (/wiki/entry/[slug])
  if (resolvedId >= WIKI_START_ID && resolvedId < CREATOR_START_ID) {
    const chunkIndex = resolvedId - WIKI_START_ID;
    const { offsets, chunkEnd } = buildOffsets(chunkIndex);
    const entries: MetadataRoute.Sitemap = [];

    const pages = await Promise.all(
      offsets.map((start) =>
        supabase
          .from("ppcf_wiki_pages")
          .select("slug")
          .order("id", { ascending: true })
          .range(start, Math.min(start + PAGE_SIZE - 1, chunkEnd))
      )
    );

    for (const page of pages) {
      if (page.error || !page.data || page.data.length === 0) {
        break;
      }
      for (const row of page.data) {
        if (!row.slug) continue;
        entries.push({
          url: `${baseUrl}/wiki/entry/${encodeURIComponent(row.slug)}`,
          changeFrequency: "monthly",
          priority: 0.65,
        });
      }
    }

    return entries;
  }

  // 59..70: Comic creators (/wiki/creators/[gcd_creator_id])
  if (resolvedId >= CREATOR_START_ID && resolvedId < TOTAL_SITEMAP_COUNT) {
    const chunkIndex = resolvedId - CREATOR_START_ID;
    const { offsets, chunkEnd } = buildOffsets(chunkIndex);
    const entries: MetadataRoute.Sitemap = [];

    const pages = await Promise.all(
      offsets.map((start) =>
        supabase
          .from("ppcf_gcd_creators")
          .select("gcd_creator_id")
          .order("gcd_creator_id", { ascending: true })
          .range(start, Math.min(start + PAGE_SIZE - 1, chunkEnd))
      )
    );

    for (const page of pages) {
      if (page.error || !page.data || page.data.length === 0) {
        break;
      }
      for (const row of page.data) {
        if (row.gcd_creator_id == null) continue;
        entries.push({
          url: `${baseUrl}/wiki/creators/${row.gcd_creator_id}`,
          changeFrequency: "monthly",
          priority: 0.6,
        });
      }
    }

    return entries;
  }

  return [];
}
