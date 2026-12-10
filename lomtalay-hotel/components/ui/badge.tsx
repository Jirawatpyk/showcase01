import type { ReactNode } from "react";

/**
 * Badge — a small, NON-interactive pill label: "Most popular", what a package includes, a nights
 * count, "verified", a cue over a photo. Anything clickable is a button (or a future FilterChip with
 * aria-pressed and a 44px target), never a Badge.
 *  - tone "solid":     a value that must stand out (tide on paper text)
 *  - tone "highlight": a promotional flag — on DEEP surfaces only (foam is a dark-surface accent)
 *  - tone "outline":   supporting info; its ring and text adapt to the surface (.on-dark / light)
 *  - tone "glass":     over a photo (frosted paper)
 *  - tone "pearl":     marks something you can act on (the mouse-following label) — pearl is for interactive things
 * Need the same look on a motion element? Use badgeClass() and keep the animation on the caller.
 * Server-safe: no hooks.
 */
export type BadgeTone = "solid" | "highlight" | "outline" | "glass" | "pearl";
export type BadgeSize = "xs" | "sm" | "md" | "lg";

const BASE = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full";
const TONE: Record<BadgeTone, string> = {
  solid: "bg-tide font-semibold text-paper",
  highlight: "bg-foam font-semibold text-deep",
  outline: "badge-outline",
  glass: "bg-paper/90 text-ink shadow-float backdrop-blur",
  pearl: "badge-pearl text-ink shadow-float",
};
const SIZE: Record<BadgeSize, string> = {
  xs: "px-2 py-px text-xs",
  sm: "px-3 py-0.5 text-xs",
  md: "px-3 py-1 text-sm",
  lg: "px-4 py-2 text-sm font-medium",
};

export function badgeClass({ tone = "outline", size = "sm" }: { tone?: BadgeTone; size?: BadgeSize } = {}) {
  return `${BASE} ${TONE[tone]} ${SIZE[size]}`;
}

export function Badge({
  tone,
  size,
  icon,
  as: Tag = "span",
  className = "",
  children,
}: {
  tone?: BadgeTone;
  size?: BadgeSize;
  /** Leading icon; hidden from screen readers — the text must carry the meaning. */
  icon?: ReactNode;
  as?: "span" | "li" | "p";
  /** Placement or group-hover only; colours come from the tone. */
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag className={`${badgeClass({ tone, size })} ${className}`}>
      {icon && (
        <span aria-hidden="true" className="inline-flex shrink-0">
          {icon}
        </span>
      )}
      {children}
    </Tag>
  );
}
