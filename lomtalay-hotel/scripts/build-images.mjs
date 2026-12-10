/**
 * Responsive images for a static export (next/image optimisation needs a server).
 *
 * For every photo in public/images it writes smaller AVIF + WebP copies to public/images/_r/
 * and a manifest (lib/generated/images.json) that components/ui/photo.tsx reads to build srcset.
 * Phones then download a 640px file instead of the 1400px original.
 *
 * Runs automatically before dev / build / typecheck (npm "pre" scripts). Photos whose content is unchanged are
 * skipped, so re-runs take well under a second. Both outputs are git-ignored.
 *
 * Adding a photo: drop a JPG/PNG/WebP (ideally ≥1400px wide) into public/images and reference
 * "/images/<name>.<ext>" in content — nothing else to do.
 */
import { createHash } from "node:crypto";
import { access, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, extname, join, parse } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "public", "images");
const OUT = join(SRC, "_r");
const MANIFEST = join(ROOT, "lib", "generated", "images.json");
const WIDTHS = [640, 1024];
const FORMATS = { avif: { quality: 50, effort: 4 }, webp: { quality: 72 } };
const EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

const exists = (path) =>
  access(path).then(
    () => true,
    () => false,
  );

/** Previous manifest: a photo whose content hash is unchanged (and whose variants exist) is skipped.
 *  A content hash, not mtime, so a fresh git checkout in CI can reuse cached variants. */
async function previousManifest() {
  try {
    return JSON.parse(await readFile(MANIFEST, "utf8"));
  } catch {
    return {};
  }
}

async function main() {
  await mkdir(OUT, { recursive: true });
  await mkdir(dirname(MANIFEST), { recursive: true });
  const files = (await readdir(SRC, { withFileTypes: true })).filter((d) => d.isFile() && EXTS.has(extname(d.name).toLowerCase()));

  const previous = await previousManifest();
  const manifest = {};
  let written = 0;
  for (const { name } of files) {
    const srcPath = join(SRC, name);
    const buffer = await readFile(srcPath);
    const hash = createHash("sha1").update(buffer).digest("hex").slice(0, 16);
    const unchanged = previous[`/images/${name}`]?.hash === hash;
    const meta = await sharp(buffer).metadata();
    const width = meta.width ?? 0;
    const height = meta.height ?? 0;
    const base = parse(name).name;
    const srcExt = extname(name).slice(1).toLowerCase();
    // smaller widths, plus a full-width AVIF (the original already serves as the full-width fallback)
    const widths = WIDTHS.filter((w) => w < width);
    const entry = { hash, width, height, avif: [], webp: [] };

    for (const [format, opts] of Object.entries(FORMATS)) {
      // when the original is already this format, it is the full-width candidate as-is
      const reuseOriginal = srcExt === format;
      const targets = reuseOriginal ? widths : [...widths, width];
      for (const w of targets) {
        const file = `${base}-${w}.${format}`;
        const out = join(OUT, file);
        if (!unchanged || !(await exists(out))) {
          await sharp(buffer).resize({ width: w, withoutEnlargement: true })[format](opts).toFile(out);
          written++;
        }
        entry[format].push([`/images/_r/${file}`, w]);
      }
      if (reuseOriginal) entry[format].push([`/images/${name}`, width]);
    }
    manifest[`/images/${name}`] = entry;
  }

  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`images: ${files.length} photos, ${written} variants written → public/images/_r, manifest → lib/generated/images.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
