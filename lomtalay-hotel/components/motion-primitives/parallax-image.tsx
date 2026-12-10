"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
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

/**
 * Image-in-frame parallax: the photo drifts a little slower than its frame while the page scrolls,
 * like looking through a window. Transform-only (no layout work), off for reduced motion.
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
  const reduce = usePrefersReducedMotion();
  const top = anchor === "top";
  const { scrollYProgress } = useScroll({ target: ref, offset: top ? ["start start", "end start"] : ["start end", "end start"] });
  const range = reduce ? ["0%", "0%"] : top ? ["0%", `${amount}%`] : [`${-amount}%`, `${amount}%`];
  const y = useTransform(scrollYProgress, [0, 1], range);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`} style={style}>
      {/* oversized so the drift never reveals an edge */}
      <motion.div className="absolute" style={{ y, inset: `-${amount + 2}% 0` }}>
        <Photo src={src} alt={alt} sizes={sizes} loading={loading} fetchPriority={fetchPriority} decoding={decoding} className={`size-full object-cover ${imgClassName}`} />
      </motion.div>
    </div>
  );
}
