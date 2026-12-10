"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { site, type Locale } from "@/config/site";
import { formatPrice, getDictionary } from "@/lib/i18n";
import { rooms } from "@/content/catalog";
import { bookingMessage, lineUrl, whatsappUrl } from "@/lib/booking";
import { OPEN_BOOKING, type OpenBookingDetail } from "@/lib/booking-events";
import { readConsent, writeConsent, type Consent } from "@/lib/analytics";
import { BookingForm } from "./booking-form";
import { IconChat } from "@/components/ui/icons";
import { Dialog, DialogBody, DialogHeader } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";

import { Button } from "@/components/ui/button";
import { surfaceClass } from "@/components/ui/surface";
import { SPRING } from "@/lib/motion";
const lowestPrice = Math.min(...rooms.map((r) => r.priceFrom));

/**
 * Everything pinned to the bottom of the screen, coordinated in one place so nothing overlaps:
 * - mobile booking bar  [price] [chat] [book]  (hidden while the hero booking form is on screen)
 * - booking sheet (bottom sheet on mobile, centred modal on desktop) opened from anywhere via openBooking()
 * - PDPA cookie banner (only when analytics is configured) — replaces the bar until answered
 */
export function BookingDock({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [sheet, setSheet] = useState<OpenBookingDetail | null>(null);
  const [heroVisible, setHeroVisible] = useState(true);
  const [consent, setConsent] = useState<Consent | null | "n/a">("n/a");

  useEffect(() => {
    const onOpen = (e: Event) => setSheet((e as CustomEvent<OpenBookingDetail>).detail);
    window.addEventListener(OPEN_BOOKING, onOpen);
    return () => window.removeEventListener(OPEN_BOOKING, onOpen);
  }, []);

  useEffect(() => {
    const target = document.getElementById("booking");
    if (!target) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- pages without a hero form always show the bar
      setHeroVisible(false);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), { threshold: 0 });
    io.observe(target);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read stored consent once on mount
    if (site.analytics.ga4Id) setConsent(readConsent());
  }, []);

  useEffect(() => {
    if (consent === "granted" && site.analytics.ga4Id) loadGa4(site.analytics.ga4Id);
  }, [consent]);

  const chatHref =
    locale === "th" && site.contact.lineOa
      ? lineUrl(site.contact.lineOa, bookingMessage({}, locale))
      : site.contact.whatsapp
        ? whatsappUrl(site.contact.whatsapp, bookingMessage({}, locale))
        : lineUrl(site.contact.lineOa, bookingMessage({}, locale));
  const chatChannel = locale === "th" && site.contact.lineOa ? "line" : "whatsapp";

  const showConsent = consent === null;
  const showBar = !heroVisible && !sheet && !showConsent;

  return (
    <>
      <AnimatePresence>
        {showBar && (
          <motion.div
            key="bar"
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            exit={{ y: "110%" }}
            transition={SPRING.glide}
            className={`fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-(--z-dock) md:hidden ${surfaceClass({ tone: "glass", elevation: "float", padding: "none", radius: "pill" })}`}
          >
            <div className="flex h-16 items-center gap-2 pl-5 pr-2">
              <p className="min-w-0 flex-1 leading-tight">
                <span className="block text-xs text-ink-soft">{dict.booking.mobileFrom}</span>
                <strong className="font-semibold tabular-nums">{formatPrice(lowestPrice, locale)}</strong>
                <span className="text-xs text-ink-soft">{dict.rooms.perNight}</span>
              </p>
              <IconButton href={chatHref} target="_blank" rel="noopener noreferrer" label={dict.chat.label} size="lg" data-track={`${chatChannel}|mobile-bar`} className="text-tide">
                <IconChat />
              </IconButton>
              {/* data-focus-key: the bar re-mounts after the sheet closes, so focus returns to the new button */}
              <Button size="md" compact data-focus-key="mobile-bar-book" onClick={() => setSheet({ source: "mobile-bar" })}>
                {dict.booking.mobileCta}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{sheet && <BookingSheet key="sheet" locale={locale} detail={sheet} onClose={() => setSheet(null)} />}</AnimatePresence>

      <AnimatePresence>
        {showConsent && (
          <motion.div
            key="consent"
            role="region"
            aria-label="Cookies"
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            exit={{ y: "110%" }}
            className={`fixed inset-x-0 bottom-0 z-(--z-dock) pb-[calc(1rem+env(safe-area-inset-bottom))] md:inset-x-auto md:bottom-4 md:right-4 md:max-w-md md:rounded-panel ${surfaceClass({ elevation: "float", padding: "sm", radius: "none" })}`}
          >
            <p className="text-sm">{dict.consent.text}</p>
            <div className="mt-3 flex gap-2">
              {/* same size as Decline: flex-1 shares the row after padding, so unequal padding = unequal widths */}
              <Button
                size="md"
                className="flex-1"
                onClick={() => {
                  writeConsent("granted");
                  setConsent("granted");
                }}
              >
                {dict.consent.accept}
              </Button>
              <Button
                variant="quiet"
                className="flex-1"
                onClick={() => {
                  writeConsent("denied");
                  setConsent("denied");
                }}
              >
                {dict.consent.decline}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function BookingSheet({ locale, detail, onClose }: { locale: Locale; detail: OpenBookingDetail; onClose: () => void }) {
  const dict = getDictionary(locale);
  return (
    <Dialog onClose={onClose} presentation="sheet" size="sm" labelledBy="booking-sheet-title" returnFocus={detail.returnFocus}>
      <DialogBody className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:p-8">
        <DialogHeader id="booking-sheet-title" title={dict.booking.title} closeLabel={dict.nav.close} />
        <BookingForm locale={locale} variant="sheet" source={detail.source} promo={detail.promo} />
      </DialogBody>
    </Dialog>
  );
}

/** Load GA4 only after consent. Events already pushed to dataLayer are picked up. */
function loadGa4(id: string) {
  if (document.getElementById("ga4")) return;
  window.dataLayer = window.dataLayer ?? [];
  // gtag must push the `arguments` object, not an array
  // eslint-disable-next-line prefer-rest-params
  const gtag = function () { window.dataLayer!.push(arguments); } as unknown as (...args: unknown[]) => void;
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", id, { anonymize_ip: true });
  const s = document.createElement("script");
  s.id = "ga4";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}
