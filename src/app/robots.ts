import type { MetadataRoute } from "next";
import { env } from "@/lib/config/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Never index private, transactional, or unreviewed surfaces (spec §26).
      disallow: ["/dashboard", "/admin", "/payment", "/login", "/register", "/auth"],
    },
    sitemap: `${env.NEXT_PUBLIC_APP_URL}/sitemap.xml`,
  };
}
