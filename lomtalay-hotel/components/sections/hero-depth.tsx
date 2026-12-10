"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Photo } from "@/components/ui/photo";

import { SPRING } from "@/lib/motion";
/**
 * Hero depth: the photo is the far plane, a band of sea haze sits in the middle, and a dark karst
 * silhouette frames the bottom-left corner as the near plane. Scrolling moves each plane at a different
 * speed (far = slow) and, on desktop, the planes drift against the mouse like looking through a window.
 *
 * The <img> stays the same eager, high-priority LCP element; only its wrappers move.
 * Phones: only the photo drifts on scroll. Reduced motion: nothing moves.
 */

/** Scroll progress through the first screen (0 at top, 1 once the hero has scrolled away). */
function useHeroProgress(): MotionValue<number> {
  const { scrollY } = useScroll();
  const vh = useRef(900);
  useEffect(() => {
    const measure = () => (vh.current = window.innerHeight || 900);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  return useTransform(scrollY, (y) => Math.min(1, Math.max(0, y / vh.current)));
}

/** Mouse position over the first screen as −0.5…0.5, eased. Stays 0 for touch, small screens and reduced motion. */
function usePointerDepth(enabled: boolean) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || window.scrollY > window.innerHeight) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        x.set(e.clientX / window.innerWidth - 0.5);
        y.set(e.clientY / window.innerHeight - 0.5);
      });
    };
    const reset = () => {
      x.set(0);
      y.set(0);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", reset);
    };
  }, [enabled, x, y]);
  const spring = SPRING.drift;
  return { x: useSpring(x, spring), y: useSpring(y, spring) };
}

export function HeroBackdrop() {
  const reduce = useReducedMotion() ?? false;
  const desktop = useMediaQuery("(min-width: 768px) and (hover: hover) and (pointer: fine)");
  const progress = useHeroProgress();
  const pointer = usePointerDepth(desktop && !reduce);
  const k = reduce ? 0 : 1; // global motion switch
  const d = desktop ? 1 : 0; // extra planes only move on desktop

  // Each plane = an outer layer for the mouse drift (px) and an inner layer for the scroll drift (%),
  // so the two never have to be mixed into one value.
  // far plane: slow on scroll, small drift against the mouse
  const photoMx = useTransform(pointer.x, (v) => v * -10 * k);
  const photoMy = useTransform(pointer.y, (v) => v * -10 * k);
  const photoSy = useTransform(progress, (p) => `${p * 12 * k}%`);
  // haze: middle depth
  const hazeMx = useTransform(pointer.x, (v) => v * -18 * k * d);
  const hazeMy = useTransform(pointer.y, (v) => v * -18 * k * d);
  const hazeSy = useTransform(progress, (p) => `${p * 20 * k * d}%`);
  // near plane: moves the most, and the opposite way on scroll (it rises past the camera)
  const nearMx = useTransform(pointer.x, (v) => v * -28 * k * d);
  const nearMy = useTransform(pointer.y, (v) => v * -28 * k * d);
  const nearSy = useTransform(progress, (p) => `${p * -22 * k * d}%`);

  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
      {/* far: the photo (LCP). Oversized so drifting never reveals an edge. */}
      <motion.div className="absolute -inset-[6%]" style={{ x: photoMx, y: photoMy }}>
        <motion.div className="size-full" style={{ y: photoSy }}>
          {/* the one-off settle animation lives on its own element so it never fights the parallax transform */}
          <div className="hero-settle size-full">
            {/* the layer is 112% wide (−6% inset each side); portrait crop on phones */}
            <Photo src="/images/hero.webp" mobileSrc="/images/hero-sm.webp" sizes="112vw" loading="eager" fetchPriority="high" className="size-full object-cover" />
          </div>
        </motion.div>
      </motion.div>

      {/* middle: a soft band of sea haze between the cliffs and the viewer */}
      <motion.div className="absolute inset-x-[-10%] top-[42%] h-[34%]" style={{ x: hazeMx, y: hazeMy }}>
        <motion.div className="size-full bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--color-canvas)_22%,transparent),transparent_70%)] blur-2xl" style={{ y: hazeSy }} />
      </motion.div>

      {/* scrim: deep lagoon from the bottom so type and the booking panel always read */}
      <div className="scrim-hero absolute inset-0" />

      {/* near: karst silhouettes framing the bottom corners, fading into the scrim */}
      <motion.div className="absolute inset-x-[-4%] bottom-[-6%] h-[46%]" style={{ x: nearMx, y: nearMy }}>
        <motion.div className="size-full" style={{ y: nearSy }}>
        <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="size-full">
          <defs>
            <linearGradient id="near-karst" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopOpacity="0.55" style={{ stopColor: "var(--color-deep)" }} />
              <stop offset="0.55" stopOpacity="0.9" style={{ stopColor: "var(--color-deep)" }} />
              <stop offset="1" stopOpacity="1" style={{ stopColor: "var(--color-deep)" }} />
            </linearGradient>
          </defs>
          {/* left only: a tall tower karst with an overhang. The right corner sits behind the booking
              panel, where a silhouette would only show as a stray dark sliver at the screen edge. */}
          <path
            fill="url(#near-karst)"
            d="M0 400V120C18 96 30 40 58 26c26-12 44 8 54 40 8 26 4 60 22 84 16 22 40 30 52 62 10 26 4 58 26 82 22 24 60 30 98 46 40 18 70 40 110 60H0Z"
          />
        </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * The hero's text column lifts away a little faster than the page. It only starts to fade once a third
 * of the hero has gone and never drops below 0.55, so wherever the reader stops scrolling the copy
 * still reads (it sits beside the fully opaque booking panel).
 */
export function HeroCopyDepth({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion() ?? false;
  const progress = useHeroProgress();
  const y = useTransform(progress, (p) => `${reduce ? 0 : p * -14}%`);
  const opacity = useTransform(progress, [0.35, 0.8], [1, reduce ? 1 : 0.55]);
  return (
    <motion.div className={className} style={{ y, opacity }}>
      {children}
    </motion.div>
  );
}
