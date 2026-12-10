"use client";

import { useEffect, useRef } from "react";
import { setScrollLocked } from "@/hooks/use-lenis";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/** Give an opener `data-focus-key="x"` so focus can find its replacement if the opener re-mounts while the dialog is open. */
function resolveOpener(opener: HTMLElement | null): HTMLElement | null {
  if (!opener) return null;
  if (opener.isConnected) return opener;
  const key = opener.dataset.focusKey;
  return key ? document.querySelector<HTMLElement>(`[data-focus-key="${CSS.escape(key)}"]`) : null;
}

/**
 * Accessible modal behaviour for a custom dialog element:
 * focus moves in and is trapped, Esc closes, page scroll is locked (ref-counted, so stacked dialogs are safe),
 * focus returns to the opener, and the Android/browser Back button closes it
 * (a history entry is pushed while open).
 *
 * StrictMode-safe: in development React mounts → cleans up → mounts effects again. The history entry is
 * pushed once per dialog instance and only removed when the dialog has really unmounted.
 */
export function useDialog(open: boolean, onClose: () => void, opts: { historyUrl?: string; returnFocus?: HTMLElement | null } = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const returnFocusRef = useRef(opts.returnFocus);
  const pushedRef = useRef(false);
  const mountedRef = useRef(false);
  useEffect(() => {
    onCloseRef.current = onClose;
    returnFocusRef.current = opts.returnFocus;
  });

  useEffect(() => {
    if (!open) return;
    mountedRef.current = true;
    const active = document.activeElement as HTMLElement | null;
    const opener = returnFocusRef.current ?? (active && active !== document.body ? active : null);
    const node = ref.current;
    setScrollLocked(true);

    if (opts.historyUrl && !pushedRef.current) {
      try {
        history.pushState({ ltDialog: true }, "", opts.historyUrl);
        pushedRef.current = true;
      } catch {
        /* sandboxed frames may refuse pushState — the dialog still works, just without a URL */
      }
    }
    const onPop = () => {
      // Back button: the browser already removed our entry.
      pushedRef.current = false;
      onCloseRef.current();
    };
    // Only a dialog that owns a history entry reacts to Back. Otherwise another dialog removing
    // its own entry (room dialog → booking sheet) would close this one too.
    const listensToBack = pushedRef.current;
    if (listensToBack) window.addEventListener("popstate", onPop);

    // Back/forward cache: following a link from inside the dialog to the URL it pushed (e.g. "open the
    // full room page") turns that navigation into a *replace*, so our entry is gone. When the page is
    // later restored from bfcache with the dialog still open, close it without history.back() — that
    // would leave the site.
    const onPageShow = (e: PageTransitionEvent) => {
      if (!e.persisted || !pushedRef.current || !opts.historyUrl) return;
      if (location.pathname !== new URL(opts.historyUrl, location.href).pathname) {
        pushedRef.current = false;
        onCloseRef.current();
      }
    };
    window.addEventListener("pageshow", onPageShow);

    const focusFirst = window.setTimeout(() => {
      const first = node?.querySelector<HTMLElement>("[data-autofocus]") ?? node?.querySelector<HTMLElement>(FOCUSABLE);
      first?.focus();
    }, 60);

    const onKey = (e: KeyboardEvent) => {
      // When dialogs overlap (room dialog closing while the booking sheet opens), only the one holding focus reacts.
      const active = document.activeElement as HTMLElement | null;
      const owner = active?.closest('[role="dialog"]');
      if (owner && owner !== node) return;
      // Focus in a toast (outside every dialog): only the top dialog reacts, and Esc belongs to the toast.
      const inToast = Boolean(active?.closest("[data-inert-exempt]"));
      if (inToast) {
        const dialogs = document.querySelectorAll('[role="dialog"]');
        if (dialogs[dialogs.length - 1] !== node || e.key === "Escape") return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
      } else if (e.key === "Tab" && node) {
        // The ring is the dialog, then any open toasts (they stay live over the dialog). Native Tab
        // order is kept inside each group (date inputs have several stops); we only bridge the edges.
        const visible = (el: HTMLElement) => el.offsetParent !== null;
        const own = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(visible);
        const extra = [...document.querySelectorAll<HTMLElement>("[data-inert-exempt]")].flatMap((r) => [...r.querySelectorAll<HTMLElement>(FOCUSABLE)]).filter(visible);
        const ring = [...own, ...extra];
        const i = active ? ring.indexOf(active) : -1;
        if (i === -1) return;
        const atEdge = e.shiftKey ? i === 0 || i === own.length : i === own.length - 1 || i === ring.length - 1;
        if (!atEdge) return;
        e.preventDefault();
        ring[(i + (e.shiftKey ? -1 : 1) + ring.length) % ring.length].focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      mountedRef.current = false;
      window.clearTimeout(focusFirst);
      document.removeEventListener("keydown", onKey);
      if (listensToBack) window.removeEventListener("popstate", onPop);
      window.removeEventListener("pageshow", onPageShow);
      setScrollLocked(false);
      window.setTimeout(() => {
        if (mountedRef.current) return; // StrictMode re-mount: the dialog is still open
        // Closed by button/Esc: remove the history entry we added.
        if (pushedRef.current) {
          pushedRef.current = false;
          history.back();
        }
        // Don't steal focus from another dialog that opened meanwhile (e.g. room → booking sheet).
        const current = document.activeElement;
        if (current && current !== document.body && !node?.contains(current) && current.closest('[role="dialog"]')) return;
        resolveOpener(opener)?.focus({ preventScroll: true });
      }, 30);
    };
  }, [open, opts.historyUrl]);

  return ref;
}
