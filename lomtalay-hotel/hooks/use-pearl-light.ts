"use client";

import { useEffect } from "react";
import { useMediaQuery, usePrefersReducedMotion } from "@/hooks/use-media-query";

const SELECTOR = ".btn-pearl, .pearl-live";
const VARS = ["--pa", "--px", "--py", "--pi"] as const;

/**
 * Mother-of-pearl that catches the light: every pearl surface (`.btn-pearl`, `.pearl-live`) gets
 * its own light direction from the mouse, like a shell turning under a lamp.
 *  - `--pa`  gradient angle, pointing from the surface towards the pointer
 *  - `--px`, `--py`  where the bright glint sits on the surface
 *  - `--pi`  glint strength, stronger as the pointer gets closer
 * Variables are set on the (few) pearl elements only — never on :root, which would restyle the whole page.
 * Until the mouse first moves, nothing is written, so surfaces keep their designed resting look (CSS defaults).
 * Touch devices: the angle turns slowly with scroll instead. Reduced motion: nothing is attached, and
 * switching it on mid-session (or unplugging the mouse) re-runs the effect and clears the variables.
 */
export function usePearlLight() {
  const reduce = usePrefersReducedMotion();
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");

  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    let mx = 0;
    let my = 0;
    let pointerSeen = false;

    const update = () => {
      raf = 0;
      if (fine && !pointerSeen) return;
      const vh = window.innerHeight;
      // read every rect first, then write — interleaving would force a style recalc per element
      const visible: { el: HTMLElement; r: DOMRect }[] = [];
      for (const el of document.querySelectorAll<HTMLElement>(SELECTOR)) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh || r.width === 0) continue; // off-screen: skip
        visible.push({ el, r });
      }
      const turn = `${(115 + ((window.scrollY / 6) % 360)).toFixed(1)}deg`;
      for (const { el, r } of visible) {
        if (fine) {
          const dx = mx - (r.left + r.width / 2);
          const dy = my - (r.top + r.height / 2);
          el.style.setProperty("--pa", `${((Math.atan2(dy, dx) * 180) / Math.PI + 90).toFixed(1)}deg`);
          el.style.setProperty("--px", `${(((mx - r.left) / r.width) * 100).toFixed(1)}%`);
          el.style.setProperty("--py", `${(((my - r.top) / r.height) * 100).toFixed(1)}%`);
          // never darker than the resting glint (the CSS default 0.25)
          el.style.setProperty("--pi", Math.max(0.25, 1 - Math.hypot(dx, dy) / 520).toFixed(3));
        } else {
          el.style.setProperty("--pa", turn);
          el.style.setProperty("--px", "30%");
          el.style.setProperty("--py", "25%");
          el.style.setProperty("--pi", "0.35");
        }
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerSeen = true;
      mx = e.clientX;
      my = e.clientY;
      schedule();
    };

    if (fine) window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", schedule);
      // back to the CSS resting look
      for (const el of document.querySelectorAll<HTMLElement>(SELECTOR)) for (const v of VARS) el.style.removeProperty(v);
    };
  }, [reduce, fine]);
}
