import type { MetadataRoute } from "next";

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

export default function robots(): MetadataRoute.Robots {
  const baseUrl = resolveRenderBaseUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/account", "/api/cron"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
