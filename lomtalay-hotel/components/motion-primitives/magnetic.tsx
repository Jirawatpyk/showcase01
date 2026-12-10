"use client";

import { motion, useSpring } from "motion/react";
import { useRef } from "react";

import { SPRING } from "@/lib/motion";
/** Gently pulls its child toward a mouse cursor. Ignores touch and pen, so it never fights a tap. */
export function Magnetic({ children, intensity = 0.25 }: { children: React.ReactNode; intensity?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const spring = SPRING.follow;
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  return (
    <motion.span
      ref={ref}
      className="inline-flex"
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * intensity);
        y.set((e.clientY - r.top - r.height / 2) * intensity);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}
