"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import type { PlaceId } from "@/content/types";
import { IconPin } from "@/components/ui/icons";
import { useMediaQuery } from "@/hooks/use-media-query";
import { SectionHeading } from "@/components/ui/section-heading";
import { EASE_OUT_SOFT as EASE, DURATION } from "@/lib/motion";

import { Button } from "@/components/ui/button";
/**
 * Map illustration palette. Token colours go through `style` (SVG presentation attributes can't
 * read CSS variables); the sea and land shades below exist only in this illustration.
 */
const MAP_SHADES = { frame: "#0b3536", shallows: "#11494a", land: "#174c4b", island: "#1d5a57", pinIdle: "#cfe7e2" } as const;
const FOAM = "var(--color-foam)";

/** Sketch-map coordinates (viewBox 600×520). Not to scale — it says so under the map. */
const RESORT = { x: 318, y: 318 };
const PLACES: Record<PlaceId, { x: number; y: number; route: string; offMap?: boolean; labelLeft?: boolean }> = {
  beach: { x: 346, y: 262, route: "M318 318 C 330 296, 338 280, 346 262" },
  pier: { x: 238, y: 150, route: "M318 318 C 300 260, 250 220, 238 150" },
  town: { x: 512, y: 300, route: "M318 318 C 380 300, 440 330, 512 300", labelLeft: true },
  airport: { x: 578, y: 120, route: "M318 318 C 420 280, 470 170, 578 120", offMap: true, labelLeft: true },
};

/**
 * A hand-drawn style map of the Ao Nang coast next to the list of travel times.
 * Pointing at, focusing or tapping a place lights its pin and draws the route from the resort.
 * The list is the accessible source of truth; the map is an illustration of it.
 */
export function Location({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).location;
  const [active, setActive] = useState<PlaceId | null>(null);
  // On phones the 600-unit map shrinks to ~350px, so 15-unit labels would render ~9px.
  // There, only the selected place is labelled — larger — and the list beside the map stays the full reference.
  const compact = useMediaQuery("(max-width: 639px)");

  return (
    <section id="location" aria-labelledby="loc-title" className="on-dark section-y bg-deep text-canvas">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
        <div className="lg:col-span-5">
          <SectionHeading id="loc-title" title={dict.title} lede={dict.body} tone="dark" className="!mb-0" />
          <address className="mt-3 not-italic text-canvas/60">
            {site.address.street}, {site.address.locality}, {site.address.region} {site.address.postalCode}
          </address>

          {/* Hover previews are mouse-only: on touch, pointerenter/leave fire around every tap and would
              undo the tap. Click / tap / Enter always *selects* (never toggles), so it can't flash off. */}
          <ul className="mt-10 border-t border-canvas/10" onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}>
            {dict.items.map((it) => {
              const on = active === it.id;
              return (
                <li key={it.id} className="border-b border-canvas/10">
                  <button
                    type="button"
                    onPointerEnter={(e) => e.pointerType === "mouse" && setActive(it.id)}
                    onFocus={() => setActive(it.id)}
                    onClick={() => setActive(it.id)}
                    className="group flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left"
                  >
                    <span className="flex items-center gap-3">
                      <span className={`size-2 rounded-full transition-all duration-500 ${on ? "scale-150 bg-foam" : "bg-canvas/30 group-hover:bg-canvas/60"}`} />
                      <span className={`transition-colors duration-300 ${on ? "text-paper" : "text-canvas/80"}`}>{it.place}</span>
                    </span>
                    <strong className={`nowrap font-display text-xl font-light transition-colors duration-300 ${on ? "text-foam" : "text-canvas/70"}`}>{it.time}</strong>
                  </button>
                </li>
              );
            })}
          </ul>

          <Button href={site.mapsUrl} target="_blank" rel="noopener noreferrer" variant="pearl" className="mt-10">
            <IconPin />
            {dict.openMap}
          </Button>
        </div>

        <figure className="lg:col-span-7">
          <div className="overflow-hidden rounded-frame ring-1 ring-canvas/10" style={{ background: MAP_SHADES.frame }}>
            <svg viewBox="0 0 600 520" role="img" aria-label={dict.mapLabel} className="block h-auto w-full">
              <defs>
                <radialGradient id="sea" cx="25%" cy="70%" r="80%">
                  <stop offset="0" stopColor={MAP_SHADES.shallows} />
                  <stop offset="1" style={{ stopColor: "var(--color-deep)" }} />
                </radialGradient>
                <pattern id="ripple" width="22" height="10" patternUnits="userSpaceOnUse">
                  <path d="M0 6 Q 5.5 2 11 6 T 22 6" fill="none" style={{ stroke: FOAM }} strokeOpacity="0.08" />
                </pattern>
                <linearGradient id="pearlStroke" x1="0" x2="1">
                  <stop offset="0" style={{ stopColor: "var(--pearl-2)" }} />
                  <stop offset="0.5" style={{ stopColor: "var(--pearl-3)" }} />
                  <stop offset="1" style={{ stopColor: "var(--pearl-4)" }} />
                </linearGradient>
              </defs>
              <rect width="600" height="520" fill="url(#sea)" />
              <rect width="600" height="520" fill="url(#ripple)" />
              {/* mainland */}
              <path d="M600 0V520H470C430 470 402 430 364 402 322 371 300 334 326 294 352 256 302 214 254 194 204 172 194 124 230 84 258 54 300 22 332 0Z" fill={MAP_SHADES.land} />
              <path d="M600 0V520H470C430 470 402 430 364 402 322 371 300 334 326 294 352 256 302 214 254 194 204 172 194 124 230 84 258 54 300 22 332 0Z" fill="none" style={{ stroke: FOAM }} strokeOpacity="0.25" strokeWidth="1.5" />
              {/* karst islands */}
              {["M88 352c10-22 30-26 40-10 8 14-4 30-20 30s-26-6-20-20Z", "M150 250c6-14 22-16 28-6 5 9-3 20-14 20s-18-4-14-14Z", "M60 180c8-16 24-18 31-8 6 10-3 22-15 22s-20-5-16-14Z", "M190 420c7-15 24-17 31-6 6 10-3 21-16 21s-19-5-15-15Z"].map((d) => (
                <path key={d} d={d} fill={MAP_SHADES.island} style={{ stroke: FOAM }} strokeOpacity="0.2" />
              ))}

              {/* routes */}
              {(Object.keys(PLACES) as PlaceId[]).map((id) => (
                <motion.path
                  key={id}
                  d={PLACES[id].route}
                  fill="none"
                  stroke="url(#pearlStroke)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={false}
                  animate={{ pathLength: active === id ? 1 : 0, opacity: active === id ? 1 : 0 }}
                  transition={{ duration: DURATION.slow, ease: EASE }}
                />
              ))}

              {/* place pins */}
              {dict.items.map((it) => {
                const p = PLACES[it.id];
                const on = active === it.id;
                return (
                  <g
                    key={it.id}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setActive(it.id)}
                    onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                    onClick={() => setActive(it.id)}
                    className="cursor-default"
                  >
                    <motion.circle cx={p.x} cy={p.y} initial={false} animate={{ r: on ? 9 : 5 }} transition={{ type: "spring", stiffness: 400, damping: 22 }} style={{ fill: on ? FOAM : MAP_SHADES.pinIdle }} />
                    <motion.circle cx={p.x} cy={p.y} initial={false} animate={{ r: on ? 20 : 5, opacity: on ? 0.25 : 0 }} transition={{ duration: DURATION.base, ease: EASE }} style={{ fill: FOAM }} />
                    <motion.text
                      x={p.labelLeft ? p.x - 14 : p.x + 14}
                      y={p.labelLeft && !p.offMap ? p.y - (compact ? 22 : 14) : p.y + (compact ? 9 : 5)}
                      textAnchor={p.labelLeft ? "end" : "start"}
                      initial={false}
                      animate={{ opacity: on ? 1 : compact ? 0 : 0.55 }}
                      className={`fill-canvas ${compact ? "text-[26px] font-semibold" : "text-[15px]"}`}
                    >
                      {p.offMap ? `${it.place} →` : it.place}
                    </motion.text>
                  </g>
                );
              })}

              {/* resort */}
              <g>
                <circle cx={RESORT.x} cy={RESORT.y} r="16" fill="url(#pearlStroke)" opacity="0.25" />
                <circle cx={RESORT.x} cy={RESORT.y} r="8" fill="url(#pearlStroke)" />
                <text x={RESORT.x - 16} y={RESORT.y + (compact ? 44 : 34)} textAnchor="end" className={`fill-paper font-display ${compact ? "text-[32px]" : "text-[20px]"}`}>
                  {dict.resort}
                </text>
              </g>
            </svg>
          </div>
          <figcaption className="mt-3 text-sm text-canvas/60">{dict.mapNote}</figcaption>
        </figure>
      </div>
    </section>
  );
}
