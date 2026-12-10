/**
 * Tiny event bus so any button on the page (room card, package, mobile bar)
 * can open the booking sheet with a pre-filled promo code — without prop drilling or a global store.
 */
export const OPEN_BOOKING = "lt:open-booking";

export interface OpenBookingDetail {
  promo?: string;
  source: string;
  /** Where focus goes when the sheet closes, if the button that opened it no longer exists (e.g. it was inside a closed dialog). */
  returnFocus?: HTMLElement | null;
}

export function openBooking(detail: OpenBookingDetail) {
  window.dispatchEvent(new CustomEvent<OpenBookingDetail>(OPEN_BOOKING, { detail }));
}
