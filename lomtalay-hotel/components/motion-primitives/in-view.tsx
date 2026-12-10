"use client";

import { motion, type HTMLMotionProps } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

type Tag = "div" | "section" | "article" | "li" | "header" | "p";

interface InViewProps extends Omit<HTMLMotionProps<"div">, "ref"> {
  as?: Tag;
  /** Delay in seconds — use for gentle staggering in lists. */
  delay?: number;
  /** Distance travelled upward while fading in (px). */
  distance?: number;
}

/** Fade + rise once when the element scrolls into view. Reduced-motion users get the content instantly. */
export function InView({ as = "div", delay = 0, distance = 28, children, ...rest }: InViewProps) {
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
}
