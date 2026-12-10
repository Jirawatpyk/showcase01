"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { DURATION, EASE_OUT_SOFT } from "@/lib/motion";

import { surfaceClass } from "@/components/ui/surface";
/**
 * StatusMessage — the inline result of something on the page (a form's error, "sent", a demo result).
 * The live region is ALWAYS in the DOM; only its content changes. A region that is created together
 * with its text is often not announced, so never mount one conditionally.
 *  - tone: info / success / error (success/error add a glyph; the text must make sense on its own)
 *  - variant "plain": a line of text; "panel": a deep box for richer content (the booking demo result)
 *  - reveal: the panel grows in and out inside the same region
 * Messages tied to a form or control belong here; results with no place on screen go to a toast.
 */
export type StatusTone = "info" | "success" | "error";

const TONE: Record<StatusTone, string> = {
  info: "text-ink-soft",
  success: "font-semibold text-success",
  error: "font-semibold text-danger",
};
/** success/error carry a glyph so the state never rests on colour alone (WCAG 1.4.1); info is a muted hint. */
const MARK: Record<StatusTone, string | null> = { info: null, success: "✓", error: "!" };

export function StatusMessage({
  tone = "info",
  variant = "plain",
  reveal = false,
  id,
  className = "",
  children,
}: {
  tone?: StatusTone;
  variant?: "plain" | "panel";
  reveal?: boolean;
  id?: string;
  /** Spacing/type for the visible message (e.g. "mt-3 px-2 text-sm"). */
  className?: string;
  children?: ReactNode;
}) {
  const has = children !== undefined && children !== null && children !== false && children !== "";
  const region = { id, role: tone === "error" ? undefined : "status", "aria-live": "polite" as const, "aria-atomic": true };

  if (variant === "panel") {
    return (
      <div {...region}>
        <AnimatePresence initial={false}>
          {has && (
            <motion.div
              initial={reveal ? { height: 0, opacity: 0 } : false}
              animate={{ height: "auto", opacity: 1 }}
              exit={reveal ? { height: 0, opacity: 0 } : undefined}
              transition={{ duration: DURATION.base, ease: EASE_OUT_SOFT }}
              className="overflow-hidden"
            >
              <div className={`${surfaceClass({ tone: "deep", padding: "sm" })} text-sm ${className}`}>{children}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div {...region} className={has ? `flex items-start gap-1.5 ${TONE[tone]} ${className}` : "sr-only"}>
      {has && (
        <>
          {MARK[tone] && (
            <span aria-hidden="true" className="shrink-0">
              {MARK[tone]}
            </span>
          )}
          <span>{children}</span>
        </>
      )}
    </div>
  );
}
