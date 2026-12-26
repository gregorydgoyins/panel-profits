import { generateSitemaps } from "../sitemap";
import { getSiteBaseUrl } from "@/lib/auth/origin";

export const revalidate = 86400;

export async function GET() {
  const baseUrl = getSiteBaseUrl();
  const sitemaps = await generateSitemaps();
  const lastmod = new Date().toISOString();

  const entries = sitemaps
    .map(
      ({ id }) =>
        `  <sitemap>\n    <loc>${baseUrl}/sitemap/${id}.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</sitemapindex>
`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
    },
  });
}
