import type { MetadataRoute } from "next";
import { defaultLocale, locales, site } from "@/config/site";
import { rooms } from "@/content/catalog";

// Static export: metadata routes must be pre-rendered at build time.
export const dynamic = "force-static";

const abs = (path: string) => new URL(path, site.url).toString();

/** Every page in every language, each listing its translations (hreflang) so Google pairs TH/EN. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...rooms.map((r) => `/rooms/${r.slug}/`)];
  return paths.flatMap((path) => {
    const languages = {
      ...Object.fromEntries(locales.map((l) => [l, abs(`/${l}${path}`)])),
      "x-default": abs(`/${defaultLocale}${path}`),
    };
    return locales.map((locale) => ({
      url: abs(`/${locale}${path}`),
      changeFrequency: path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : 0.8,
      alternates: { languages },
    }));
  });
}
