"use client";

import { motion, useMotionTemplate, useMotionValue } from "motion/react";

/**
 * Card with a soft light that follows the mouse (Magic Card–style, written from scratch).
 * The effect is only wired for precise pointers; on touch it is a plain card.
 */
export function GlowCard({ className = "", children, glow = "rgba(217,119,75,.18)" }: { className?: string; children: React.ReactNode; glow?: string }) {
  const mx = useMotionValue(-999);
  const my = useMotionValue(-999);
  const background = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, ${glow}, transparent 60%)`;

  return (
    <div
      className={`group relative overflow-hidden ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      onPointerLeave={() => {
        mx.set(-999);
        my.set(-999);
      }}
    >
      <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 hidden [@media(hover:hover)_and_(pointer:fine)]:block" style={{ background }} />
      {children}
    </div>
  );
}
