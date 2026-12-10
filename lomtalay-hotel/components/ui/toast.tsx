"use client";

import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { DURATION, EASE_OUT_SOFT, TOAST_TIMEOUT } from "@/lib/motion";
import { IconButton } from "@/components/ui/icon-button";
import { IconClose } from "@/components/ui/icons";
import type { StatusTone } from "@/components/ui/status-message";
import { surfaceClass } from "@/components/ui/surface";
/**
 * Toasts — results that have no place on screen: after a dialog closed, after a new tab was opened,
 * or when the browser blocked it. Messages tied to a form or control use <StatusMessage> instead,
 * and form errors never become toasts.
 *
 * - The region (two hidden live regions + the visible stack) is mounted once, before any toast, and
 *   is `data-inert-exempt`, so toasts stay announced and clickable over an open Dialog.
 * - success/info leave after TOAST_TIMEOUT; errors stay until dismissed. Hover or focus pauses the
 *   timer (WCAG 2.2.1). Toasts never take focus; Esc inside one closes it. At most `max` at a time.
 */
export interface ToastOptions {
  tone?: StatusTone;
  title: string;
  description?: string;
  action?: { label: string; onClick?: () => void; href?: string };
  /** ms; default TOAST_TIMEOUT for success/info, never for errors. */
  duration?: number;
}
interface ToastItem extends ToastOptions {
  id: number;
}
interface ToastApi {
  toast: (opts: ToastOptions) => number;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast must be used inside <ToastProvider>");
  return api;
}

const MARK: Record<StatusTone, { sign: string; className: string }> = {
  info: { sign: "i", className: "bg-canvas-2 text-ink-soft" },
  success: { sign: "✓", className: "bg-success text-paper" },
  error: { sign: "!", className: "bg-danger text-paper" },
};

export function ToastProvider({ label, closeLabel, max = 3, children }: { label: string; closeLabel: string; max?: number; children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [announce, setAnnounce] = useState<{ polite: string; assertive: string }>({ polite: "", assertive: "" });
  const nextId = useRef(1);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the portal target only exists on the client
    setMounted(true);
  }, []);

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((t) => t.id !== id)), []);
  const toast = useCallback(
    (opts: ToastOptions) => {
      const id = nextId.current++;
      const item: ToastItem = { tone: "info", ...opts, id };
      setItems((list) => [...list, item].slice(-max));
      const text = [opts.title, opts.description].filter(Boolean).join(". ");
      // clear first so the same text announced twice is still read
      setAnnounce({ polite: "", assertive: "" });
      requestAnimationFrame(() => setAnnounce(opts.tone === "error" ? { polite: "", assertive: text } : { polite: text, assertive: "" }));
      return id;
    },
    [max],
  );

  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {mounted &&
        createPortal(
          <section
            aria-label={label}
            data-inert-exempt=""
            className="pointer-events-none fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-(--z-toast) flex flex-col items-center gap-2 md:inset-x-auto md:bottom-6 md:right-6 md:items-end"
          >
            {/* emptied with the stack, so a screen reader browsing later doesn't find a dismissed message */}
            <p role="status" className="sr-only">
              {items.length ? announce.polite : ""}
            </p>
            <p role="alert" className="sr-only">
              {items.length ? announce.assertive : ""}
            </p>
            <AnimatePresence initial={false}>
              {items.map((t) => (
                <ToastCard key={t.id} item={t} closeLabel={closeLabel} onDismiss={() => dismiss(t.id)} />
              ))}
            </AnimatePresence>
          </section>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

function ToastCard({ item, closeLabel, onDismiss }: { item: ToastItem; closeLabel: string; onDismiss: () => void }) {
  const tone = item.tone ?? "info";
  const lifetime = item.duration ?? (tone === "error" ? Infinity : TOAST_TIMEOUT);
  const remaining = useRef(lifetime);
  const startedAt = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const cardRef = useRef<HTMLDivElement>(null);
  const cameFrom = useRef<HTMLElement | null>(null);
  const close = useCallback(() => {
    const back = cameFrom.current;
    if (back?.isConnected && cardRef.current?.contains(document.activeElement)) back.focus();
    onDismiss();
  }, [onDismiss]);
  const dismissRef = useRef(close);
  useEffect(() => {
    dismissRef.current = close;
  });

  const run = useCallback(() => {
    if (timer.current !== undefined || !Number.isFinite(remaining.current)) return;
    startedAt.current = performance.now();
    timer.current = window.setTimeout(() => {
      timer.current = undefined;
      dismissRef.current();
    }, remaining.current);
  }, []);
  const pause = useCallback(() => {
    if (timer.current === undefined) return;
    window.clearTimeout(timer.current);
    timer.current = undefined;
    remaining.current -= performance.now() - startedAt.current;
  }, []);
  // hover and focus each hold the card; it counts down only when neither does
  const held = useRef({ hover: false, focus: false });
  const hold = useCallback(
    (why: "hover" | "focus", on: boolean) => {
      held.current[why] = on;
      if (held.current.hover || held.current.focus) pause();
      else run();
    },
    [pause, run],
  );

  useEffect(() => {
    run();
    return () => window.clearTimeout(timer.current);
  }, [run]);

  const mark = MARK[tone];
  return (
    <motion.div
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: DURATION.fast, ease: EASE_OUT_SOFT }}
      onMouseEnter={() => hold("hover", true)}
      onMouseLeave={() => hold("hover", false)}
      onFocus={(e) => {
        const from = e.relatedTarget as HTMLElement | null;
        if (from && !e.currentTarget.contains(from)) cameFrom.current = from;
        hold("focus", true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hold("focus", false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          close();
        }
      }}
      data-tone={tone}
      className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 ${surfaceClass({ elevation: "float", padding: "sm" })}`}
    >
      <span aria-hidden="true" className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${mark.className}`}>
        {mark.sign}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-snug">{item.title}</p>
        {item.description && <p className="mt-1 text-sm text-ink-soft">{item.description}</p>}
        {item.action &&
          (item.action.href ? (
            <a href={item.action.href} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-tide">
              <span className="link-draw">{item.action.label}</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => {
                item.action?.onClick?.();
                close();
              }}
              className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-tide"
            >
              <span className="link-draw">{item.action.label}</span>
            </button>
          ))}
      </div>
      <IconButton label={closeLabel} tone="plain" spin onClick={close} className="-mr-2 -mt-2">
        <IconClose />
      </IconButton>
    </motion.div>
  );
}
