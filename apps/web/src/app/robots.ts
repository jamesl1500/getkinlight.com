import type { MetadataRoute } from "next";

import { isProductionDeployment, SITE_URL } from "@/lib/site";

// Only production is indexed. Signed-in pages, auth, API, and ad landing pages
// stay out of search results.
export default function robots(): MetadataRoute.Robots {
  if (!isProductionDeployment()) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/auth/",
        "/start/",
        "/guides/confirm",
        "/guides/unsubscribe",
        "/dashboard",
        "/calendar",
        "/care",
        "/tasks",
        "/family",
        "/conversations",
        "/supply",
        "/settings",
        "/assistant",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
