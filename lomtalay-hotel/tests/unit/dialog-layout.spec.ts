import { expect, test } from "@playwright/test";
import { BREAKPOINT, centredQuery, DIALOG_LAYOUT, type Presentation } from "@/components/ui/dialog-layout";

/**
 * The Dialog picks its motion (card vs sheet) from `centredFrom`, while Tailwind places it from
 * `container`. If they disagree, a centred card slides by its own height and pops, or a bottom
 * sheet fades in place. This keeps the two in step.
 */
const presentations = Object.keys(DIALOG_LAYOUT) as Presentation[];

for (const p of presentations) {
  test(`${p}: centredFrom matches where the container centres it`, () => {
    const { container, centredFrom } = DIALOG_LAYOUT[p];
    const classes = container.split(/\s+/);
    if (centredFrom === "always") {
      expect(classes).toContain("items-center");
    } else if (centredFrom === "never") {
      expect(classes.some((c) => c.endsWith("items-center"))).toBe(false);
    } else {
      expect(classes).toContain("items-end"); // a sheet below the breakpoint…
      expect(classes).toContain(`${centredFrom}:items-center`); // …a centred card from it
      expect(classes.filter((c) => c.endsWith(":items-center"))).toEqual([`${centredFrom}:items-center`]);
    }
  });
}

test("centredQuery turns a breakpoint into its media query", () => {
  expect(centredQuery("center")).toBe("all");
  expect(centredQuery("fullscreen")).toBe("not all");
  expect(centredQuery("sheet")).toBe(`(min-width: ${BREAKPOINT.md})`);
  expect(centredQuery("adaptive")).toBe(`(min-width: ${BREAKPOINT.sm})`);
});
