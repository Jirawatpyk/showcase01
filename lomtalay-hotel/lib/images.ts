/**
 * Looks up the responsive variants that scripts/build-images.mjs generated for a photo in
 * public/images. Unknown paths (remote URLs, a photo added without re-running the script) fall back
 * to the plain src, so nothing breaks — they just are not resized.
 */
import manifest from "@/lib/generated/images.json";

type Variant = [url: string, width: number];
interface ManifestEntry {
  width: number;
  height: number;
  avif: Variant[];
  webp: Variant[];
}

export interface ResponsiveImage {
  src: string;
  width?: number;
  height?: number;
  /** `srcset` for <source type="image/avif"> */
  avif?: string;
  /** `srcset` for the <img> (WebP, or the original's format) */
  srcSet?: string;
}

// generated JSON: tuples widen to arrays, so state the shape the script writes
const entries = manifest as unknown as Record<string, ManifestEntry>;
const toSrcSet = (variants: Variant[]) => variants.map(([url, w]) => `${url} ${w}w`).join(", ");

export function getImage(src: string): ResponsiveImage {
  const entry = entries[src];
  if (!entry) return { src };
  return {
    src,
    width: entry.width,
    height: entry.height,
    avif: entry.avif.length ? toSrcSet(entry.avif) : undefined,
    srcSet: entry.webp.length ? toSrcSet(entry.webp) : undefined,
  };
}
