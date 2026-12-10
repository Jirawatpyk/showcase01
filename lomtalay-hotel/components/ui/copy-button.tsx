"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { IconCheck, IconCopy } from "./icons";
import { DURATION } from "@/lib/motion";

/**
 * Copies a value (phone, email, LINE id) and confirms in place: the icon turns into a tick and
 * "Copied" is announced politely. Falls back silently if the clipboard is blocked.
 */
export function CopyButton({ value, label, copiedLabel, className = "" }: { value: string; label: string; copiedLabel: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked (insecure context / permissions) — the value is still visible to select */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={`group/copy inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium transition-colors hover:bg-ink/5 ${className}`}
      aria-label={`${label} ${value}`}
    >
      <span className="relative grid size-5 place-items-center">
        <AnimatePresence initial={false} mode="popLayout">
          {copied ? (
            <motion.span key="ok" initial={{ scale: 0.3, rotate: -30, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.3, opacity: 0 }} transition={{ type: "spring", stiffness: 500, damping: 26 }} className="text-tide">
              <IconCheck size={18} />
            </motion.span>
          ) : (
            <motion.span key="copy" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.3, opacity: 0 }} transition={{ duration: DURATION.instant }}>
              <IconCopy size={18} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span aria-live="polite" className="min-w-[5.5em] text-left">
        {copied ? copiedLabel : label}
      </span>
    </button>
  );
}
