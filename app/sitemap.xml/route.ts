import { generateSitemaps } from "../sitemap";

export const revalidate = 86400;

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

export async function GET() {
  const baseUrl = resolveRenderBaseUrl();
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
