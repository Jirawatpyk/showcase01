"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-media-query";
import { Photo } from "@/components/ui/photo";

interface ParallaxImageProps {
  src: string;
  alt?: string;
  /** How far the photo travels inside its frame, in % of the frame height (each way). */
  amount?: number;
  /**
   * Where the drift is measured from.
   *  - "through" (default): across the whole pass through the viewport, −amount → +amount. For frames
   *    that start below the fold.
   *  - "top": from the moment the frame's top meets the viewport top, 0 → +amount. For frames already
   *    on screen at load (a page hero): the first paint and the hydrated state are both 0, so nothing snaps.
   */
  anchor?: "through" | "top";
  /** Classes for the frame — it must have a size (aspect-*, h-*, or inset-0 on an absolute frame). */
  className?: string;
  imgClassName?: string;
  style?: React.CSSProperties;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
  /** Defaults to "async" for lazy images and the browser default for eager ones (LCP should not wait). */
  decoding?: "async" | "sync" | "auto";
  /** How wide the frame is drawn (see Photo). */
  sizes: string;
}

const SCROLL_TIMELINES = "(animation-timeline: view())";

/**
 * Image-in-frame parallax: the photo drifts a little slower than its frame while the page scrolls,
 * like looking through a window. Transform-only, off for reduced motion.
 *
 * Driven by a CSS scroll timeline (.parallax-layer in globals.css): it runs on the compositor, so
 * scrolling costs no JavaScript. Browsers without scroll-driven animations get the same drift from
 * Motion (ParallaxFallback), mounted after hydration only when CSS can't do it.
 */
export function ParallaxImage({
  src,
  alt = "",
  amount = 7,
  anchor = "through",
  className = "relative",
  imgClassName = "",
  style,
  loading = "lazy",
  fetchPriority,
  decoding = loading === "lazy" ? "async" : "auto",
  sizes,
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature test needs the browser
    if (typeof CSS !== "undefined" && !CSS.supports(SCROLL_TIMELINES)) setFallback(true);
  }, []);

  const top = anchor === "top";
  const layer = {
    inset: `-${amount + 2}% 0`,
    "--parallax-from": top ? "0%" : `${-amount}%`,
    "--parallax-to": `${amount}%`,
  } as React.CSSProperties;
  const photo = <Photo src={src} alt={alt} sizes={sizes} loading={loading} fetchPriority={fetchPriority} decoding={decoding} className={`size-full object-cover ${imgClassName}`} />;

  return (
    <div ref={ref} className={`parallax-frame overflow-clip ${className}`} style={style}>
      {/* oversized so the drift never reveals an edge. overflow-clip, not hidden: hidden makes a scroll
          container, and the CSS view() timeline would track this frame instead of the page */}
      {fallback ? (
        <ParallaxFallback target={ref} amount={amount} top={top} style={layer}>
          {photo}
        </ParallaxFallback>
      ) : (
        <div className="parallax-layer absolute" data-anchor={anchor} style={layer}>
          {photo}
        </div>
      )}
    </div>
  );
}

/** Motion-driven drift for browsers without CSS scroll timelines (same offsets, same linear range). */
function ParallaxFallback({ target, amount, top, style, children }: { target: RefObject<HTMLDivElement | null>; amount: number; top: boolean; style: React.CSSProperties; children: React.ReactNode }) {
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset: top ? ["start start", "end start"] : ["start end", "end start"] });
  const range = reduce ? ["0%", "0%"] : top ? ["0%", `${amount}%`] : [`${-amount}%`, `${amount}%`];
  const y = useTransform(scrollYProgress, [0, 1], range);
  return (
    <motion.div className="absolute" style={{ ...style, y }}>
      {children}
    </motion.div>
  );
}
