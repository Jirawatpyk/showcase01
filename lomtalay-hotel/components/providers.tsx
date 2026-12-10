"use client";

import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { useLenis } from "@/hooks/use-lenis";
import { usePearlLight } from "@/hooks/use-pearl-light";
import { trackClickFromElement } from "@/lib/analytics";
import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { ToastProvider } from "@/components/ui/toast";

/**
 * App-wide client providers: honour the OS "reduce motion" setting, smooth scroll on desktop,
 * light-catching pearl surfaces, and one delegated click listener for contact-link tracking
 * (data-track="channel|source"), and the toast region (notifications).
 */
export function Providers({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const t = getDictionary(locale).toast;
  useLenis();
  usePearlLight();
  useEffect(() => {
    const onClick = (e: MouseEvent) => trackClickFromElement(e.target as Element);
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider label={t.region} closeLabel={t.close}>
        {children}
      </ToastProvider>
    </MotionConfig>
  );
}
