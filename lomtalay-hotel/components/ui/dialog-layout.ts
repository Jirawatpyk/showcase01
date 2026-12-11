/**
 * Where each Dialog presentation sits, and from which breakpoint it is a centred card. Kept in one
 * record so the layout (Tailwind classes) and the motion (card vs sheet, picked in JS) can't drift
 * apart: a centred card must fade, a bottom sheet must slide off the bottom.
 *
 * Pure data with no React, so `tests/unit/dialog-layout.spec.ts` can check that each `centredFrom`
 * matches the `items-center` breakpoint in its `container`.
 */
export type Presentation = "center" | "sheet" | "adaptive" | "fullscreen";

/** Tailwind's default breakpoints (globals.css doesn't override them). */
export const BREAKPOINT = { sm: "40rem", md: "48rem" } as const;
export type Breakpoint = keyof typeof BREAKPOINT;

export const DIALOG_LAYOUT: Record<Presentation, { container: string; centredFrom: Breakpoint | "always" | "never" }> = {
  center: { container: "items-center justify-center p-6", centredFrom: "always" },
  sheet: { container: "items-end justify-center md:items-center md:p-6", centredFrom: "md" },
  adaptive: { container: "items-end justify-center sm:items-center sm:p-6", centredFrom: "sm" },
  fullscreen: { container: "", centredFrom: "never" },
};

/** The media query that is true while `presentation` sits as a centred card. */
export function centredQuery(presentation: Presentation): string {
  const from = DIALOG_LAYOUT[presentation].centredFrom;
  if (from === "always") return "all";
  if (from === "never") return "not all";
  return `(min-width: ${BREAKPOINT[from]})`;
}
