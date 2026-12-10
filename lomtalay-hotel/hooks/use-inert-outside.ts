"use client";

import { useEffect, type RefObject } from "react";

/**
 * While `active`, makes everything outside `root` unreachable — keyboard, pointer and screen
 * readers — by setting `inert` on every other child of <body>. `root` must be a direct child of
 * <body> (dialogs portal there) or sit inside one of the `keep` elements.
 *
 * Reference-counted per element, so overlays can stack (room dialog → booking sheet): closing
 * one never releases an element another still holds. Elements that were already inert before
 * any of us touched them are left alone. Elements marked `data-inert-exempt` (the toast region) stay
 * live, so notifications are still announced and can be dismissed over an open dialog.
 */
const holds = new Map<HTMLElement, number>();

function hold(el: HTMLElement) {
  const n = holds.get(el) ?? 0;
  if (n === 0 && el.inert) return false; // inert for someone else's reason — not ours to manage
  holds.set(el, n + 1);
  el.inert = true;
  return true;
}

function release(el: HTMLElement) {
  const n = (holds.get(el) ?? 1) - 1;
  if (n > 0) holds.set(el, n);
  else {
    holds.delete(el);
    el.inert = false;
  }
}

export function useInertOutside(active: boolean, root: RefObject<HTMLElement | null>, keep?: () => (Element | null)[]) {
  useEffect(() => {
    if (!active) return;
    const own = root.current;
    const spared = new Set<Element | null>([own, ...(keep?.() ?? [])]);
    const held = [...document.body.children].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && !spared.has(el) && !el.contains(own) && el.tagName !== "SCRIPT" && !el.hasAttribute("data-inert-exempt") && hold(el),
    );
    return () => held.forEach(release);
    // keep is read once per activation on purpose
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, root]);
}
