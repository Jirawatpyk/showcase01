import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

/**
 * Surface — a panel the content sits on: tone (what it's made of) + elevation (how high it floats).
 *  - tone "paper": solid paper, ink text
 *  - tone "glass": frosted paper over a photo — one recipe for panels (hero booking panel, mobile bar);
 *    the header bar and the small Badge/IconButton glass keep their own
 *  - tone "deep":  sea-deep; sets .on-dark so focus rings and quiet buttons inside follow
 *  - tone "tint":  a faint lift on a dark band (the featured package)
 *  - elevation "flat":  in the flow (paper gets a hairline)
 *  - elevation "float": over the page — toast, mobile bar (paper gets a hairline too: it overlaps content)
 *  - elevation "card":  a card resting on a band (shadow only)
 *  - elevation "panel": the main panel over the hero
 *  --shadow-modal / --shadow-sheet belong to <Dialog>, not here.
 * Padding: pass breakpoint changes (md:p-8) in className, never a base padding — Tailwind orders its
 * CSS by utility, not by the order in the string. For a custom set use padding="none".
 * Server-safe: no hooks. Use surfaceClass() on motion elements.
 */
export type SurfaceTone = "paper" | "glass" | "deep" | "tint";
export type SurfaceElevation = "flat" | "float" | "card" | "panel";
export type SurfacePadding = "none" | "sm" | "md" | "lg";
export type SurfaceRadius = "panel" | "frame" | "pill" | "none";

export interface SurfaceStyle {
  tone?: SurfaceTone;
  elevation?: SurfaceElevation;
  padding?: SurfacePadding;
  radius?: SurfaceRadius;
}

const TONE: Record<SurfaceTone, string> = {
  paper: "bg-paper text-ink",
  // 85% keeps small ink-soft text at >= 4.5:1 even when the mobile bar passes over the deep bands
  glass: "on-light border border-paper/60 bg-paper/85 backdrop-blur-xl backdrop-saturate-150",
  deep: "on-dark bg-deep text-canvas",
  tint: "bg-canvas/[0.07]",
};
const SHADOW: Record<SurfaceElevation, string> = {
  flat: "",
  float: "shadow-float",
  card: "shadow-card",
  panel: "shadow-panel",
};
const PADDING: Record<SurfacePadding, string> = { none: "", sm: "p-4", md: "p-6", lg: "p-7" };
const RADIUS: Record<SurfaceRadius, string> = { panel: "rounded-panel", frame: "rounded-frame", pill: "rounded-full", none: "" };

export function surfaceClass({ tone = "paper", elevation = "flat", padding = "md", radius = "panel" }: SurfaceStyle = {}) {
  // paper needs a hairline wherever its edge meets other content (in the flow, or floating over it)
  const hairline = tone === "paper" && (elevation === "flat" || elevation === "float") ? "ring-1 ring-rule" : "";
  return [TONE[tone], SHADOW[elevation], hairline, PADDING[padding], RADIUS[radius]].filter(Boolean).join(" ");
}

type SurfaceTag = "div" | "aside" | "article" | "section" | "form" | "li";
type SurfaceProps<T extends SurfaceTag> = SurfaceStyle & { as?: T; className?: string; children?: ReactNode } & Omit<ComponentPropsWithoutRef<T>, "className" | "children">;

export function Surface<T extends SurfaceTag = "div">({ as, tone, elevation, padding, radius, className = "", children, ...rest }: SurfaceProps<T>) {
  const Tag = (as ?? "div") as ElementType;
  return (
    <Tag {...rest} className={`${surfaceClass({ tone, elevation, padding, radius })} ${className}`.trim()}>
      {children}
    </Tag>
  );
}
