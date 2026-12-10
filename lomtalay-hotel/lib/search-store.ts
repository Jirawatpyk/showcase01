"use client";

import { useSyncExternalStore } from "react";

/**
 * One shared booking search (dates + guests) for every booking form on the page — the hero bar
 * and the booking sheet always show the same values. Kept in sessionStorage so it survives page
 * changes and the trip to the booking engine and back.
 * Promo codes are deliberately NOT stored here: a code must only apply where the guest can see it.
 */
export interface SearchState {
  checkin: string;
  checkout: string;
  adults: number;
  children: number;
}

const STORAGE_KEY = "lt-search";
const EMPTY: SearchState = { checkin: "", checkout: "", adults: 2, children: 0 };

let current: SearchState | null = null;
const listeners = new Set<() => void>();

function load(): SearchState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const s = JSON.parse(raw) as Partial<SearchState>;
    return {
      checkin: typeof s.checkin === "string" ? s.checkin : "",
      checkout: typeof s.checkout === "string" ? s.checkout : "",
      adults: Number.isInteger(s.adults) ? (s.adults as number) : EMPTY.adults,
      children: Number.isInteger(s.children) ? (s.children as number) : EMPTY.children,
    };
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): SearchState {
  if (current === null) current = load();
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setSearch(next: SearchState) {
  current = next;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable (private mode) — state still works for this page */
  }
  listeners.forEach((l) => l());
}

export function useSearch(): SearchState {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}
