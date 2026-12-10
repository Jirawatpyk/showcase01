"use client";

import { useEffect } from "react";
import type Lenis from "lenis";

let instance: Lenis | null = null;
let lockCount = 0;

/**
 * Pause/resume page scrolling while a dialog is open. Reference-counted: with two dialogs open at once
 * (one closing, one opening) the page stays locked until the last one releases. Safe when Lenis is off.
 */
export function setScrollLocked(locked: boolean) {
  lockCount = Math.max(0, lockCount + (locked ? 1 : -1));
  const isLocked = lockCount > 0;
  if (instance) {
    if (isLocked) instance.stop();
    else instance.start();
  }
  document.documentElement.style.overflow = isLocked ? "hidden" : "";
}

/**
 * Smooth scrolling for desktop mouse/trackpad users only.
 * Off for touch devices and for people who ask the OS to reduce motion.
 * Loaded lazily so it never blocks first paint.
 */
export function useLenis() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    let raf = 0;
    let cancelled = false;
    import("lenis").then(({ default: LenisCtor }) => {
      if (cancelled) return;
      instance = new LenisCtor({ lerp: 0.12, anchors: { offset: -80 } });
      const loop = (time: number) => {
        instance?.raf(time);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      instance?.destroy();
      instance = null;
    };
  }, []);
}
