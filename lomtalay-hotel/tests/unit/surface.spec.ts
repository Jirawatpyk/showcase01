import { expect, test } from "@playwright/test";
import { surfaceClass } from "@/components/ui/surface";

test.describe("surfaceClass", () => {
  test("default: paper, flat (hairline), p-6, panel radius", () => {
    expect(surfaceClass()).toBe("bg-paper text-ink ring-1 ring-rule p-6 rounded-panel");
  });
  test("one glass recipe, light inside; deep marks itself dark", () => {
    const glass = surfaceClass({ tone: "glass" });
    expect(glass).toContain("on-light");
    expect(glass).toContain("bg-paper/85");
    expect(glass).toContain("backdrop-blur-xl");
    expect(surfaceClass({ tone: "deep" })).toMatch(/\bon-dark\b.*\bbg-deep\b/);
  });
  test("elevation: card has no hairline, float on paper has both", () => {
    expect(surfaceClass({ elevation: "card" })).not.toContain("ring-");
    const float = surfaceClass({ elevation: "float" });
    expect(float).toContain("shadow-float");
    expect(float).toContain("ring-1 ring-rule");
    expect(surfaceClass({ tone: "deep", elevation: "float" })).not.toContain("ring-");
  });
  test("padding none and radius options add nothing stray", () => {
    expect(surfaceClass({ padding: "none" })).not.toMatch(/\bp-\d/);
    expect(surfaceClass({ radius: "none" })).not.toContain("rounded");
    expect(surfaceClass({ radius: "pill" })).toContain("rounded-full");
  });
});
