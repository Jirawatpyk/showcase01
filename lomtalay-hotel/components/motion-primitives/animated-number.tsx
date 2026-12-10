"use client";

import { motion, useInView, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useRef } from "react";

import { SPRING } from "@/lib/motion";
interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  locale?: string;
  className?: string;
}

/**
 * Counts up when scrolled into view.
 * The real value is always available to screen readers (sr-only), the moving digits are aria-hidden.
 */
export function AnimatedNumber({ value, decimals = 0, locale = "en-US", className }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const fmt = new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const mv = useSpring(0, SPRING.drift);
  const text = useTransform(mv, (v) => fmt.format(v));

  useEffect(() => {
    if (!inView) return;
    if (reduce) mv.jump(value);
    else mv.set(value);
  }, [inView, reduce, value, mv]);

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{fmt.format(value)}</span>
      <motion.span aria-hidden="true">{text}</motion.span>
    </span>
  );
}
