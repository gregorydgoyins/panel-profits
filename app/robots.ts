import type { MetadataRoute } from "next";
import { getSiteBaseUrl } from "@/lib/auth/origin";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteBaseUrl();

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
