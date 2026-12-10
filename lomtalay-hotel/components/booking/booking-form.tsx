"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { addDays, buildBookingUrl, openInNewTab, nightsBetween, parseISODate, toISODate, validateBooking, type BookingError, type BookingQuery } from "@/lib/booking";
import { setSearch, useSearch, type SearchState } from "@/lib/search-store";
import { track } from "@/lib/analytics";
import { IconCheck, IconShield } from "@/components/ui/icons";
import { badgeClass } from "@/components/ui/badge";
import { StatusMessage } from "@/components/ui/status-message";
import { useToast } from "@/components/ui/toast";
import { DateInput, Field, Stepper, TextInput } from "@/components/ui/form";
import { EASE_OUT_SOFT_CSS, SPRING } from "@/lib/motion";


import { Button } from "@/components/ui/button";
import { surfaceClass } from "@/components/ui/surface";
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
  const { toast } = useToast();
  const cfg = site.booking;
  const isHero = variant === "hero";
  // Dates + guests are shared by every form on the page; the promo code is local and never persisted.
  const state = useSearch();
  const [promo, setPromo] = useState(promoProp ?? "");
  const [message, setMessage] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const [today, setToday] = useState("");
  const [demoUrl, setDemoUrl] = useState<string | null>(null);
  // handing the guest to the booking engine: the button shows it until the new page takes over
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (!leaving) return;
    const reset = () => setLeaving(false);
    const backstop = window.setTimeout(reset, 8000); // navigation never happened (blocked, 204, offline)
    const onShow = (e: PageTransitionEvent) => e.persisted && reset(); // Back from the engine (bfcache)
    // LINE / WhatsApp links open an app and this page never unloads: clear it when the guest comes back
    const onVisible = () => document.visibilityState === "visible" && reset();
    window.addEventListener("pageshow", onShow);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(backstop);
      window.removeEventListener("pageshow", onShow);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [leaving]);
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
    if (!cfg.openInNewTab) {
      setLeaving(true);
      return window.location.assign(url);
    }
    // a blocked pop-up used to fail silently: offer the same tab instead
    if (!openInNewTab(url)) {
      const t = getDictionary(locale).toast;
      toast({ tone: "error", title: t.popupBlocked, description: t.popupBlockedBody, action: { label: t.openHere, onClick: () => window.location.assign(url) } });
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label={dict.title}
      className={
        isHero
          ? `${surfaceClass({ tone: "glass", elevation: "panel", padding: "none" })} p-3 sm:p-4`
          : ""
      }
    >
      <div ref={fieldsRef} className="grid grid-cols-2 gap-2.5">
        <Field label={dict.checkin} invalid={invalid === "checkin"} describedBy={invalid === "checkin" ? `${id}-msg` : undefined}>
          <DateInput value={state.checkin} min={today || undefined} max={maxDate} onChange={(checkin) => update({ checkin })} />
        </Field>
        <Field
          label={dict.checkout}
          invalid={invalid === "checkout"}
          describedBy={invalid === "checkout" ? `${id}-msg` : undefined}
          trailing={
            // popLayout positions the exiting chip absolutely against the (relative) label row
            <AnimatePresence mode="popLayout">
              {nights > 0 && (
                <motion.span
                  key={nights}
                  initial={{ opacity: 0, scale: 0.6, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={SPRING.pop}
                  className={badgeClass({ tone: "solid", size: "xs" })}
                >
                  {dict.nights(nights)}
                </motion.span>
              )}
            </AnimatePresence>
          }
        >
          <DateInput
            value={state.checkout}
            min={state.checkin ? toISODate(addDays(parseISODate(state.checkin)!, 1)) : today || undefined}
            max={maxDate}
            onChange={(checkout) => update({ checkout })}
          />
        </Field>

        <Stepper label={dict.adults} value={state.adults} min={1} max={cfg.maxAdults} onChange={(adults) => update({ adults })} decLabel={dict.decrease} incLabel={dict.increase} />
        <Stepper label={dict.children} value={state.children} min={0} max={cfg.maxChildren} onChange={(children) => update({ children })} decLabel={dict.decrease} incLabel={dict.increase} />

        {!isHero && (
          <Field label={dict.promo} className="col-span-2">
            <TextInput
              inputMode="text"
              autoCapitalize="characters"
              autoComplete="off"
              maxLength={24}
              placeholder={dict.promoPlaceholder}
              transform="uppercase"
              value={promo}
              onChange={(e) => {
                setPromo(e.target.value);
                setDemoUrl(null);
              }}
            />
          </Field>
        )}

        <Button type="submit" size="xl" loading={leaving} className="col-span-2">
          {dict.submit}
        </Button>
      </div>

      <StatusMessage id={`${id}-msg`} tone={message?.kind ?? "info"} className="mt-3 px-2 text-sm">
        {message?.text}
      </StatusMessage>

      {/* demo build: where the guest *would* go — the region stays mounted so the result is announced */}
      <StatusMessage tone="success" variant="panel" reveal className="mt-3">
        {demoUrl && (
          <>
            <p className="font-semibold text-foam">{dict.demoTitle}</p>
            <p className="mt-1 text-canvas/80">{dict.demoBody}</p>
            <code className="mt-2 block break-all rounded-lg bg-canvas/10 p-2 text-xs">{demoUrl}</code>
          </>
        )}
      </StatusMessage>

      {isHero ? (
        // solid paper strip: the panel itself is glass (15% see-through), too little margin for this small text over dark photos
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
