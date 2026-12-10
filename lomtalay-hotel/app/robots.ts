import type { MetadataRoute } from "next";
import { site } from "@/config/site";

// Static export: metadata routes must be pre-rendered at build time.
export const dynamic = "force-static";

/** Demo builds stay out of search results; a real hotel's site is fully crawlable and points to its sitemap. */
export default function robots(): MetadataRoute.Robots {
  if (site.demo) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", site.url).toString(),
  };
}
