"use client";

import { openBooking } from "@/lib/booking-events";
import { track } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import type { ButtonStyle } from "@/components/ui/button-class";

/** Any "book" button outside the booking form: opens the booking sheet, optionally with a promo code. */
export function BookButton({
  children,
  promo,
  source,
  offerId,
  className,
  ...style
}: Omit<ButtonStyle, "shape"> & { children: React.ReactNode; promo?: string; source: string; offerId?: string; className?: string }) {
  return (
    <Button
      {...style}
      className={className}
      onClick={() => {
        if (offerId) track({ name: "offer_click", offer: offerId });
        openBooking({ promo, source });
      }}
    >
      {children}
    </Button>
  );
}
