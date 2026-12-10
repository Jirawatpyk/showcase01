"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-media-query";

interface ParallaxImageProps {
  src: string;
  alt?: string;
  /** How far the photo travels inside its frame, in % of the frame height (each way). */
  amount?: number;
  /** Classes for the frame — it must have a size (aspect-*, h-*, or inset-0 on an absolute frame). */
  className?: string;
  imgClassName?: string;
  style?: React.CSSProperties;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
}

/**
 * Image-in-frame parallax: the photo drifts a little slower than its frame while the page scrolls,
 * like looking through a window. Transform-only (no layout work), off for reduced motion.
 */
export function ParallaxImage({ src, alt = "", amount = 7, className = "relative", imgClassName = "", style, loading = "lazy", fetchPriority }: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : [`${-amount}%`, `${amount}%`]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`} style={style}>
      {/* oversized so the drift never reveals an edge */}
      <motion.div className="absolute" style={{ y, inset: `-${amount + 2}% 0` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading={loading} fetchPriority={fetchPriority} decoding="async" className={`size-full object-cover ${imgClassName}`} />
      </motion.div>
    </div>
  );
}
