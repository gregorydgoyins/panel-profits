import type { MetadataRoute } from "next";
import { createAdminServerClient } from "@/lib/supabase/admin";

export const revalidate = 3600;

const MARKET_HUB_SLUGS = [
  "copper-age-keys",
  "silver-age-keys",
  "bronze-age-keys",
  "canadian-price-variants",
  "raw-grading-arbitrage",
  "low-yield-modern-sleepers",
];

const CHUNK_SIZE = 50000;
const PAGE_SIZE = 1000;

export async function generateSitemaps() {
  // id: 0 = core & market hubs; id: 1..7 = 7 x 50,000 issue chunks covering all 341,596 issues
  return [
    { id: 0 },
    { id: 1 },
    { id: 2 },
    { id: 3 },
    { id: 4 },
    { id: 5 },
    { id: 6 },
    { id: 7 },
  ];
}

export default async function sitemap(props: {
  id: Promise<number | string> | number | string;
}): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    "https://comicbookstockexchange.com"
  ).replace(/\/$/, "");
  const resolvedId = Number(await props.id);

  if (resolvedId === 0) {
    const now = new Date();
    const coreUrls: MetadataRoute.Sitemap = [
      {
        url: `${baseUrl}/`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.9,
      },
      {
        url: `${baseUrl}/screeners`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.9,
      },
      {
        url: `${baseUrl}/bin-radar`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.9,
      },
    ];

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

  // Fetch in parallel 1,000-row PostgREST pages (5 concurrent requests per wave)
  const offsets: number[] = [];
  for (let start = chunkStart; start <= chunkEnd; start += PAGE_SIZE) {
    offsets.push(start);
  }

  for (let i = 0; i < offsets.length; i += 10) {
    const wave = offsets.slice(i, i + 10);
    const pages = await Promise.all(
      wave.map((start) =>
        supabase
          .from("panel_profits_supply_model_v5")
          .select("issue_id, gross_printed")
          .order("publication_year", { ascending: true })
          .order("issue_id", { ascending: true })
          .range(start, Math.min(start + PAGE_SIZE - 1, chunkEnd))
      )
    );

    let done = false;
    for (const page of pages) {
      if (page.error || !page.data || page.data.length === 0) {
        done = true;
        break;
      }
      for (const row of page.data) {
        entries.push({
          url: `${baseUrl}/comics/${row.issue_id}`,
          changeFrequency: "weekly",
          priority: row.gross_printed !== null ? 0.8 : 0.7,
        });
      }
      if (page.data.length < PAGE_SIZE) {
        done = true;
      }
    }
    if (done) break;
  }

  return entries;
}
