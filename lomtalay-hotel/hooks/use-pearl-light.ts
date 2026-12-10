"use client";

import { useEffect } from "react";

const SELECTOR = ".btn-pearl, .pearl-live";

/**
 * Mother-of-pearl that catches the light: every pearl surface (`.btn-pearl`, `.pearl-live`) gets
 * its own light direction from the mouse, like a shell turning under a lamp.
 *  - `--pa`  gradient angle, pointing from the surface towards the pointer
 *  - `--px`, `--py`  where the bright glint sits on the surface
 *  - `--pi`  glint strength, stronger as the pointer gets closer
 * Variables are set on the (few) pearl elements only — never on :root, which would restyle the whole page.
 * Touch devices: the angle turns slowly with scroll instead. Reduced motion: nothing is attached.
 */
export function usePearlLight() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let raf = 0;
    let mx = -1e4;
    let my = -1e4;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const el of document.querySelectorAll<HTMLElement>(SELECTOR)) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh || r.width === 0) continue; // off-screen: skip
        if (fine) {
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const dx = mx - cx;
          const dy = my - cy;
          const dist = Math.hypot(dx, dy);
          el.style.setProperty("--pa", `${((Math.atan2(dy, dx) * 180) / Math.PI + 90).toFixed(1)}deg`);
          el.style.setProperty("--px", `${(((mx - r.left) / r.width) * 100).toFixed(1)}%`);
          el.style.setProperty("--py", `${(((my - r.top) / r.height) * 100).toFixed(1)}%`);
          el.style.setProperty("--pi", Math.max(0, 1 - dist / 520).toFixed(3));
        } else {
          const turn = (window.scrollY / 6) % 360;
          el.style.setProperty("--pa", `${(115 + turn).toFixed(1)}deg`);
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
    };
  }, []);
}
