import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

/**
 * Tailwind 4's translate-*, scale-* and rotate-* utilities set the individual `translate`, `scale`
 * and `rotate` CSS properties, not `transform`. A hand-written list such as
 * `transition-[color,transform]` therefore doesn't cover them, and the movement snaps instead of
 * easing. Name the real properties, e.g. `transition-[color,translate]`. (The built-in
 * `transition-transform` utility is fine: it already lists all four.)
 *
 * This is the fast source check. `tests/e2e/motion.spec.ts` checks the rendered pages too, which
 * also catches a transition written in CSS (e.g. `.btn-*`) on an element given a translate/scale/
 * rotate utility.
 */
const ROOTS = ["app", "components", "lib"];
/** `transform` as a whole item of a `transition-[a,b,c]` list (so `transform-origin` doesn't count). */
const TRANSFORM_IN_LIST = /transition-\[(?:[^\],]*,)*transform(?:,[^\]]*)?\]/;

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
      .flatMap((line, i) => (TRANSFORM_IN_LIST.test(line) ? [`${file}:${i + 1}`] : [])),
  );
  expect(offenders).toEqual([]);
});

test("the check matches whole list items only", () => {
  expect(TRANSFORM_IN_LIST.test("transition-[color,transform]")).toBe(true);
  expect(TRANSFORM_IN_LIST.test("transition-[transform,opacity]")).toBe(true);
  expect(TRANSFORM_IN_LIST.test("transition-[a,transform,b]")).toBe(true);
  expect(TRANSFORM_IN_LIST.test("transition-[transform-origin,opacity]")).toBe(false);
  expect(TRANSFORM_IN_LIST.test("transition-[color,translate]")).toBe(false);
  expect(TRANSFORM_IN_LIST.test("transition-transform")).toBe(false);
});
