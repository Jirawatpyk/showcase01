"use client";

import { useSyncExternalStore } from "react";

/** Subscribe to a CSS media query. Server render (and first paint) assumes `false`. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * Hydration-safe reduced-motion flag. Motion's `useReducedMotion` already reads `true` on the first
 * client render, so any value derived from it (e.g. a parallax offset) mismatches the server HTML;
 * this one starts `false` like the server and flips right after hydration.
 */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
