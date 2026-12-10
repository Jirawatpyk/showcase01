"use client";

import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { useLenis } from "@/hooks/use-lenis";
import { trackClickFromElement } from "@/lib/analytics";

/**
 * App-wide client providers: honour the OS "reduce motion" setting, smooth scroll on desktop,
 * and one delegated click listener for contact-link tracking (data-track="channel|source").
 */
export function Providers({ children }: { children: React.ReactNode }) {
  useLenis();
  useEffect(() => {
    const onClick = (e: MouseEvent) => trackClickFromElement(e.target as Element);
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
