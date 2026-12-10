/**
 * Conversion tracking — the proof of ROI for the hotel owner.
 * Events are pushed to window.dataLayer (works with GA4 via gtag or Google Tag Manager).
 * Nothing is sent anywhere until the visitor accepts cookies (PDPA) and a GA4 id is configured.
 */

export type TrackEvent =
  | { name: "booking_search"; checkin: string; checkout: string; nights: number; adults: number; children: number; has_promo: boolean; source: string }
  | { name: "booking_error"; reason: string }
  | { name: "contact_click"; channel: "line" | "whatsapp" | "phone" | "email"; source: string }
  | { name: "room_view"; room: string }
  | { name: "offer_click"; offer: string };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function track(event: TrackEvent): void {
  if (typeof window === "undefined") return;
  const { name, ...params } = event;
  if (window.gtag) {
    // GA4 (loaded after consent). transport_type beacon survives navigation to the booking engine.
    window.gtag("event", name, { ...params, transport_type: "beacon" });
  } else {
    // Google Tag Manager convention / queue until consent.
    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push({ event: name, ...params });
  }
}

/** Delegated tracking for plain links: <a data-track="line|contact"> → contact_click {channel, source}. */
export function trackClickFromElement(el: Element | null): void {
  const node = el?.closest<HTMLElement>("[data-track]");
  if (!node) return;
  const [channel, source = "unknown"] = (node.dataset.track ?? "").split("|");
  if (channel === "line" || channel === "whatsapp" || channel === "phone" || channel === "email") {
    track({ name: "contact_click", channel, source });
  }
}

export const CONSENT_KEY = "lt-consent";
export type Consent = "granted" | "denied";

export function readConsent(): Consent | null {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function writeConsent(v: Consent): void {
  try {
    window.localStorage.setItem(CONSENT_KEY, v);
  } catch {
    /* storage blocked (private mode) — consent just isn't remembered */
  }
}
