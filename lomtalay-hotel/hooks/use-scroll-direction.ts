"use client";

import { useEffect, useState } from "react";

/**
 * Header behaviour from scroll: `scrolled` once past the top, `hidden` while the reader scrolls down
 * (more room for content) and shown again on any upward scroll. Throttled to one read per frame.
 */
export function useScrollDirection(threshold = 40) {
  const [state, setState] = useState({ scrolled: false, hidden: false });

  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const read = () => {
      ticking = false;
      const y = window.scrollY;
      const delta = y - last;
      if (Math.abs(delta) < 6) return; // ignore jitter
      const scrolled = y > threshold;
      const hidden = delta > 0 && y > window.innerHeight * 0.6;
      last = y;
      setState((s) => (s.scrolled === scrolled && s.hidden === hidden ? s : { scrolled, hidden }));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(read);
      }
    };
    // initial state (e.g. reload mid-page), read on the next frame
    const first = requestAnimationFrame(() => setState({ scrolled: window.scrollY > threshold, hidden: false }));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", onScroll);
    };
  }, [threshold]);

  return state;
}
