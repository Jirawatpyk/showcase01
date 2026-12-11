import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

/**
 * Tailwind 4's translate-*, scale-* and rotate-* utilities set the individual `translate`, `scale`
 * and `rotate` CSS properties, not `transform`. A hand-written list such as
 * `transition-[color,transform]` therefore doesn't cover them, and the movement snaps instead of
 * easing. Name the real properties, e.g. `transition-[color,translate]`. (The built-in
 * `transition-transform` utility is fine: it already lists all four.)
 */
const ROOTS = ["app", "components", "lib"];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return e.name === "generated" ? [] : sourceFiles(path);
    return /\.(tsx?|css)$/.test(e.name) ? [path] : [];
  });
}

test("no arbitrary transition list names `transform` instead of translate/scale/rotate", () => {
  const offenders = ROOTS.flatMap(sourceFiles).flatMap((file) =>
    readFileSync(file, "utf8")
      .split("\n")
      .flatMap((line, i) => (/transition-\[[^\]]*\btransform\b[^\]]*\]/.test(line) ? [`${file}:${i + 1}`] : [])),
  );
  expect(offenders).toEqual([]);
});
