"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { addDays, buildBookingUrl, nightsBetween, parseISODate, toISODate, validateBooking, type BookingError, type BookingQuery } from "@/lib/booking";
import { setSearch, useSearch, type SearchState } from "@/lib/search-store";
import { track } from "@/lib/analytics";
import { SlidingNumber } from "@/components/motion-primitives/sliding-number";
import { IconCheck, IconMinus, IconPlus, IconShield } from "@/components/ui/icons";
import { badgeClass } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/icon-button";
import { EASE_OUT_SOFT as EASE, EASE_OUT_SOFT_CSS, DURATION } from "@/lib/motion";


interface BookingFormProps {
  locale: Locale;
  /** "hero": frosted panel over the hero photo. "sheet": inside the booking sheet (shows the promo field). */
  variant?: "hero" | "sheet";
  source: string;
  /** Pre-filled promo code (from a package). Only the sheet variant shows — and therefore sends — a promo. */
  promo?: string;
}

export function BookingForm({ locale, variant = "hero", source, promo: promoProp }: BookingFormProps) {
  const dict = getDictionary(locale).booking;
  const id = useId();
  const cfg = site.booking;
  const isHero = variant === "hero";
  // Dates + guests are shared by every form on the page; the promo code is local and never persisted.
  const state = useSearch();
  const [promo, setPromo] = useState(promoProp ?? "");
  const [message, setMessage] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const [today, setToday] = useState("");
  const [demoUrl, setDemoUrl] = useState<string | null>(null);
  /** Which date field the last error is about — marked aria-invalid and tied to the message. */
  const [invalid, setInvalid] = useState<"checkin" | "checkout" | null>(null);
  /** The fields' wrapper — given a small sideways "nudge" when a submit fails (no re-mount, focus stays put). */
  const fieldsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the date is only known on the client
    setToday(toISODate(new Date()));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a new package opened the sheet: use its code
    setPromo(promoProp ?? "");
  }, [promoProp]);

  const maxDate = today ? toISODate(addDays(parseISODate(today)!, cfg.maxAdvanceDays)) : undefined;
  const nights = nightsBetween(state.checkin, state.checkout);

  function errorText(err: BookingError): string {
    const n = err === "tooLong" ? cfg.maxNights : err === "tooFar" ? cfg.maxAdvanceDays : 0;
    return dict.errors[err].replace("{n}", String(n));
  }

  function update(patch: Partial<SearchState>) {
    const next = { ...state, ...patch };
    let msg: typeof message = null;
    // Never block the guest: if check-out isn't after check-in, move it to the next day and say so.
    if (patch.checkin && next.checkin) {
      const ci = parseISODate(next.checkin);
      const co = parseISODate(next.checkout);
      if (ci && (!co || co <= ci)) {
        next.checkout = toISODate(addDays(ci, 1));
        if (state.checkout) msg = { kind: "info", text: dict.adjusted };
      }
    }
    setSearch(next);
    setMessage(msg);
    setInvalid(null);
    setDemoUrl(null);
  }

  /** The field a guest has to change to fix this error (guests errors live in the steppers). */
  function fieldFor(err: BookingError): "checkin" | "checkout" | null {
    switch (err) {
      case "missingDates":
        return state.checkin ? "checkout" : "checkin";
      case "pastDate":
      case "tooFar":
        return "checkin";
      case "checkoutBeforeCheckin":
      case "tooLong":
        return "checkout";
      default:
        return null;
    }
  }

  function fail(err: BookingError) {
    setMessage({ kind: "error", text: errorText(err) });
    setInvalid(fieldFor(err));
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fieldsRef.current?.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(5px)" }, { transform: "translateX(-3px)" }, { transform: "translateX(0)" }],
        { duration: 450 /* ms: WAAPI, a short "no" nudge */, easing: EASE_OUT_SOFT_CSS },
      );
    }
    track({ name: "booking_error", reason: err });
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q: BookingQuery = { ...state, promo: isHero ? "" : promo, lang: locale };
    const hasDates = Boolean(state.checkin && state.checkout);
    // Exactly one date picked: ask for the other one rather than silently dropping it.
    if (!hasDates && (state.checkin || state.checkout)) return fail("missingDates");
    if (hasDates) {
      const err = validateBooking(q, cfg);
      if (err) return fail(err);
    }
    // No dates is allowed: the engine opens on its own date picker instead of us blocking the click.
    const url = buildBookingUrl(hasDates ? q : { ...q, checkin: "", checkout: "" }, cfg, site.contact);
    track({
      name: "booking_search",
      checkin: state.checkin,
      checkout: state.checkout,
      nights: hasDates ? nights : 0,
      adults: state.adults,
      children: state.children,
      has_promo: Boolean(q.promo),
      source,
    });
    // Demo build: the engine URL is a placeholder, so show where the guest *would* go instead of a dead page.
    if (site.demo) {
      setDemoUrl(url);
      return;
    }
    if (cfg.openInNewTab) window.open(url, "_blank", "noopener,noreferrer");
    else window.location.assign(url);
  }

  // 16px minimum on phones (no iOS zoom-on-focus); a little larger where there's room
  const input = "w-full min-w-0 min-h-8 bg-transparent text-base text-ink outline-none [color-scheme:light] sm:text-[1.05rem]";

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label={dict.title}
      className={
        isHero
          ? "on-light rounded-panel border border-paper/40 bg-paper/80 p-3 shadow-panel backdrop-blur-2xl backdrop-saturate-150 sm:p-4"
          : ""
      }
    >
      <div ref={fieldsRef} className="grid grid-cols-2 gap-2.5">
        <label className="field">
          <span className="field-label">{dict.checkin}</span>
          <input
            type="date"
            className={input}
            value={state.checkin}
            min={today || undefined}
            max={maxDate}
            onChange={(e) => update({ checkin: e.target.value })}
            aria-invalid={invalid === "checkin" || undefined}
            aria-describedby={invalid === "checkin" ? `${id}-msg` : undefined}
            lang="en-CA" /* keeps the ISO, Gregorian (ค.ศ.) date format engines expect */
          />
        </label>
        <label className="field">
          {/* relative: popLayout positions the exiting chip absolutely against this label */}
          <span className="field-label relative flex items-center justify-between gap-2">
            {dict.checkout}
            <AnimatePresence mode="popLayout">
              {nights > 0 && (
                <motion.span
                  key={nights}
                  initial={{ opacity: 0, scale: 0.6, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ type: "spring", stiffness: 500, damping: 28 }}
                  className={badgeClass({ tone: "solid", size: "xs" })}
                >
                  {dict.nights(nights)}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
          <input
            type="date"
            className={input}
            value={state.checkout}
            min={state.checkin ? toISODate(addDays(parseISODate(state.checkin)!, 1)) : today || undefined}
            max={maxDate}
            onChange={(e) => update({ checkout: e.target.value })}
            aria-invalid={invalid === "checkout" || undefined}
            aria-describedby={invalid === "checkout" ? `${id}-msg` : undefined}
            lang="en-CA"
          />
        </label>

        <Stepper label={dict.adults} value={state.adults} min={1} max={cfg.maxAdults} onChange={(adults) => update({ adults })} dec={dict.decrease} inc={dict.increase} />
        <Stepper label={dict.children} value={state.children} min={0} max={cfg.maxChildren} onChange={(children) => update({ children })} dec={dict.decrease} inc={dict.increase} />

        {!isHero && (
          <label className="field col-span-2">
            <span className="field-label">{dict.promo}</span>
            <input
              type="text"
              inputMode="text"
              autoCapitalize="characters"
              autoComplete="off"
              maxLength={24}
              placeholder={dict.promoPlaceholder}
              className={`${input} uppercase placeholder:normal-case placeholder:text-ink-soft`}
              value={promo}
              onChange={(e) => {
                setPromo(e.target.value);
                setDemoUrl(null);
              }}
            />
          </label>
        )}

        <button type="submit" className="btn-primary col-span-2 min-h-14 text-[1.05rem]">
          {dict.submit}
        </button>
      </div>

      <p id={`${id}-msg`} aria-live="polite" className={`px-2 text-sm ${message ? "mt-3" : "sr-only"} ${message?.kind === "error" ? "font-semibold text-danger" : "text-ink-soft"}`}>
        {message?.text ?? ""}
      </p>

      <AnimatePresence initial={false}>
        {demoUrl && (
          <motion.div
            role="status"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: DURATION.base, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="mt-3 rounded-panel bg-deep p-4 text-sm text-canvas">
              <p className="font-semibold text-foam">{dict.demoTitle}</p>
              <p className="mt-1 text-canvas/80">{dict.demoBody}</p>
              <code className="mt-2 block break-all rounded-lg bg-canvas/10 p-2 text-xs">{demoUrl}</code>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isHero ? (
        // solid paper strip: the panel itself is 80% translucent, which left this small text at ~4.1:1 over dark photos
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 rounded-field bg-paper px-3 py-2 text-[0.8rem] text-ink-soft">
          {dict.assurances.map((a) => (
            <li key={a} className="flex items-center gap-1.5">
              <IconCheck size={14} className="text-tide" />
              {a}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 flex items-center gap-1.5 px-2 text-xs text-ink-soft">
          <IconShield size={14} />
          {dict.secureNote}
        </p>
      )}
    </form>
  );
}

function Stepper({ label, value, min, max, onChange, dec, inc }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; dec: string; inc: string }) {
  return (
    <div className="field" role="group" aria-label={label}>
      <span className="field-label">{label}</span>
      <div className="flex items-center justify-between gap-2">
        <IconButton label={`${dec} ${label}`} fillOnHover className="text-ink" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min}>
          <IconMinus size={15} />
        </IconButton>
        <output className="text-lg font-semibold" aria-live="polite">
          <SlidingNumber value={value} />
        </output>
        <IconButton label={`${inc} ${label}`} fillOnHover className="text-ink" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max}>
          <IconPlus size={15} />
        </IconButton>
      </div>
    </div>
  );
}
