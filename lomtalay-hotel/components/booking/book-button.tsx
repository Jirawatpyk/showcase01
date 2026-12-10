"use client";

import { openBooking } from "@/lib/booking-events";
import { track } from "@/lib/analytics";

/** Any "book" button outside the booking form: opens the booking sheet, optionally with a promo code. */
export function BookButton({ children, promo, source, className = "btn-primary", offerId }: { children: React.ReactNode; promo?: string; source: string; className?: string; offerId?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        if (offerId) track({ name: "offer_click", offer: offerId });
        openBooking({ promo, source });
      }}
    >
      {children}
    </button>
  );
}
