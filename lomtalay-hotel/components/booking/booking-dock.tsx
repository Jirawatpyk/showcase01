"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { site, type Locale } from "@/config/site";
import { formatPrice, getDictionary } from "@/lib/i18n";
import { rooms } from "@/content/catalog";
import { bookingMessage, lineUrl, whatsappUrl } from "@/lib/booking";
import { OPEN_BOOKING, type OpenBookingDetail } from "@/lib/booking-events";
import { readConsent, writeConsent, type Consent } from "@/lib/analytics";
import { useDialog } from "@/hooks/use-dialog";
import { BookingForm } from "./booking-form";
import { IconChat, IconClose } from "@/components/ui/icons";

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
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
            className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 rounded-full border border-paper/60 bg-paper/85 shadow-[0_20px_50px_-20px_rgb(8_42_43/0.6)] backdrop-blur-xl backdrop-saturate-150 md:hidden"
          >
            <div className="flex h-16 items-center gap-2 pl-5 pr-2">
              <p className="min-w-0 flex-1 leading-tight">
                <span className="block text-xs text-ink-soft">{dict.booking.mobileFrom}</span>
                <strong className="font-semibold tabular-nums">{formatPrice(lowestPrice, locale)}</strong>
                <span className="text-xs text-ink-soft">{dict.rooms.perNight}</span>
              </p>
              <a
                href={chatHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={dict.chat.label}
                data-track={`${chatChannel}|mobile-bar`}
                className="grid size-12 place-items-center rounded-full text-tide ring-1 ring-rule-strong/50 transition-transform active:scale-90"
              >
                <IconChat />
              </a>
              {/* data-focus-key: the bar re-mounts after the sheet closes, so focus returns to the new button */}
              <button type="button" className="btn-primary !min-h-12 !px-5" data-focus-key="mobile-bar-book" onClick={() => setSheet({ source: "mobile-bar" })}>
                {dict.booking.mobileCta}
              </button>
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
            className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl md:inset-x-auto md:bottom-4 md:right-4 md:max-w-md md:rounded-panel md:border"
          >
            <p className="text-sm">{dict.consent.text}</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                className="btn-primary !min-h-11 flex-1"
                onClick={() => {
                  writeConsent("granted");
                  setConsent("granted");
                }}
              >
                {dict.consent.accept}
              </button>
              <button
                type="button"
                className="btn-quiet flex-1"
                onClick={() => {
                  writeConsent("denied");
                  setConsent("denied");
                }}
              >
                {dict.consent.decline}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function BookingSheet({ locale, detail, onClose }: { locale: Locale; detail: OpenBookingDetail; onClose: () => void }) {
  const dict = getDictionary(locale);
  const ref = useDialog(true, onClose, { returnFocus: detail.returnFocus });
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-deep/60 backdrop-blur-[6px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        onClick={onClose}
      />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-sheet-title"
        initial={{ y: "100%", scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: "100%", scale: 0.98 }}
        transition={{ type: "spring", stiffness: 240, damping: 30, mass: 0.9 }}
        className="relative max-h-[92dvh] w-full overflow-y-auto rounded-t-frame bg-canvas p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_-30px_80px_-30px_rgb(8_42_43/0.6)] md:max-w-lg md:rounded-frame md:p-8"
        data-lenis-prevent
      >
        {/* grab handle (visual cue on phones) */}
        <span aria-hidden="true" className="mx-auto mb-4 block h-1 w-10 rounded-full bg-rule-strong/40 md:hidden" />
        <div className="mb-5 flex items-center justify-between">
          <h2 id="booking-sheet-title" className="text-3xl">
            {dict.booking.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.nav.close}
            className="grid size-11 place-items-center rounded-full ring-1 ring-rule-strong/50 transition-transform duration-300 hover:rotate-90 active:scale-90"
          >
            <IconClose />
          </button>
        </div>
        <BookingForm locale={locale} variant="sheet" source={detail.source} promo={detail.promo} />
      </motion.div>
    </div>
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
