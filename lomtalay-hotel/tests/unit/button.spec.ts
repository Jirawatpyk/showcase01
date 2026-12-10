import { expect, test } from "@playwright/test";
import { buttonClass } from "@/components/ui/button-class";

test.describe("buttonClass", () => {
  test("filled variants default to lg (52px), outlined to md (48px) — the sizes the site always had", () => {
    expect(buttonClass()).toBe("btn-primary min-h-(--btn-h-lg) px-7");
    expect(buttonClass({ variant: "pearl" })).toContain("min-h-(--btn-h-lg)");
    expect(buttonClass({ variant: "quiet" })).toBe("btn-quiet min-h-(--btn-h-md) px-7");
    expect(buttonClass({ variant: "glass" })).toContain("btn-glass min-h-(--btn-h-md)");
  });
  test("size, circle, block and elevated", () => {
    expect(buttonClass({ size: "sm" })).toContain("min-h-(--btn-h-sm) px-5");
    expect(buttonClass({ size: "xl" })).toContain("text-[1.05rem]");
    expect(buttonClass({ size: "md", compact: true })).toBe("btn-primary min-h-(--btn-h-md) px-5");
    expect(buttonClass({ shape: "circle", size: "md" })).toBe("btn-primary size-(--btn-h-md) px-0");
    expect(buttonClass({ block: true })).toMatch(/\bw-full\b/);
    expect(buttonClass({ elevated: true })).toContain("shadow-float");
    expect(buttonClass()).not.toMatch(/w-full|shadow-float/);
  });
});
