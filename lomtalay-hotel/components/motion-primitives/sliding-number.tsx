"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

/**
 * A number that rolls up or down when it changes (like a counter wheel) — used by the guest steppers.
 * During the roll the old and new digits are both on screen, so the animated digits are aria-hidden and a
 * visually hidden copy holds the single real value: screen readers and aria-live regions read just "3", never "23".
 */
export function SlidingNumber({ value, className = "" }: { value: number; className?: string }) {
  // Derived state: remember the previous value to know which way to roll (React's "adjust state on prop change" pattern).
  const [prev, setPrev] = useState(value);
  const [direction, setDirection] = useState(1);
  if (value !== prev) {
    setDirection(value > prev ? 1 : -1);
    setPrev(value);
  }

  return (
    <span className={`relative inline-flex h-[1.4em] min-w-[1ch] justify-center overflow-hidden tabular-nums ${className}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="contents">
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.span
          key={value}
          custom={direction}
          variants={{
            enter: (d: number) => ({ y: `${d * 100}%`, opacity: 0 }),
            center: { y: "0%", opacity: 1 },
            exit: (d: number) => ({ y: `${d * -100}%`, opacity: 0 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.6 }}
          className="block leading-[1.4em]"
        >
          {value}
        </motion.span>
      </AnimatePresence>
      </span>
    </span>
  );
}
