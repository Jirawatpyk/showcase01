"use client";

import { useEffect, useId, useState } from "react";
import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { addDays, buildBookingUrl, nightsBetween, parseISODate, toISODate, validateBooking, type BookingError, type BookingQuery } from "@/lib/booking";
import { setSearch, useSearch, type SearchState } from "@/lib/search-store";
import { track } from "@/lib/analytics";
import { IconArrow, IconMinus, IconPlus, IconShield } from "@/components/ui/icons";

interface BookingFormProps {
  locale: Locale;
  /** "hero": horizontal bar on desktop. "sheet": stacked, used in the booking sheet (shows the promo field). */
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
    setDemoUrl(null);
  }

  function fail(err: BookingError) {
    setMessage({ kind: "error", text: errorText(err) });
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

  const field = "flex flex-col gap-1 rounded-2xl bg-white/90 px-4 py-2.5 ring-1 ring-ink-55/40 focus-within:ring-2 focus-within:ring-ink";
  const label = "text-xs font-semibold text-ink-70";
  const input = "w-full min-h-8 bg-transparent text-base text-ink outline-none [color-scheme:light]";

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label={dict.title}
      className={isHero ? "grid gap-2 rounded-3xl bg-sand/95 p-2 shadow-2xl shadow-ink/20 backdrop-blur md:grid-cols-[1fr_1fr_auto_auto_auto] md:items-stretch" : "grid gap-3"}
    >
      <label className={field}>
        <span className={label}>{dict.checkin}</span>
        <input
          type="date"
          className={input}
          value={state.checkin}
          min={today || undefined}
          max={maxDate}
          onChange={(e) => update({ checkin: e.target.value })}
          lang="en-CA" /* keeps the ISO, Gregorian (ค.ศ.) date format engines expect */
        />
      </label>
      <label className={field}>
        <span className={label}>
          {dict.checkout}
          {nights > 0 && <span className="ml-2 font-normal text-sea">· {dict.nights(nights)}</span>}
        </span>
        <input
          type="date"
          className={input}
          value={state.checkout}
          min={state.checkin ? toISODate(addDays(parseISODate(state.checkin)!, 1)) : today || undefined}
          max={maxDate}
          onChange={(e) => update({ checkout: e.target.value })}
          lang="en-CA"
        />
      </label>

      <Stepper label={dict.adults} value={state.adults} min={1} max={cfg.maxAdults} onChange={(adults) => update({ adults })} dec={dict.decrease} inc={dict.increase} className={field} labelClass={label} />
      <Stepper label={dict.children} value={state.children} min={0} max={cfg.maxChildren} onChange={(children) => update({ children })} dec={dict.decrease} inc={dict.increase} className={field} labelClass={label} />

      {!isHero && (
        <label className={field}>
          <span className={label}>{dict.promo}</span>
          <input
            type="text"
            inputMode="text"
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={24}
            placeholder={dict.promoPlaceholder}
            className={`${input} uppercase placeholder:normal-case placeholder:text-ink-70`}
            value={promo}
            onChange={(e) => {
              setPromo(e.target.value);
              setDemoUrl(null);
            }}
          />
        </label>
      )}

      <button type="submit" className="btn-cta min-h-14 rounded-2xl px-6 text-base md:min-h-0">
        {dict.submit}
        <IconArrow />
      </button>

      <p id={`${id}-msg`} aria-live="polite" className={`text-sm md:col-span-full ${message ? "" : "sr-only"} ${message?.kind === "error" ? "font-semibold text-cta" : "text-ink-70"}`}>
        {message?.text ?? ""}
      </p>
      {demoUrl && (
        <div role="status" className="rounded-2xl bg-ink p-4 text-sm text-white md:col-span-full">
          <p className="font-semibold text-sunset">{dict.demoTitle}</p>
          <p className="mt-1 text-white/85">{dict.demoBody}</p>
          <code className="mt-2 block break-all rounded-lg bg-white/10 p-2 text-xs">{demoUrl}</code>
        </div>
      )}
      <p className="flex items-center gap-1.5 px-2 text-xs text-ink-70 md:col-span-full">
        <IconShield size={14} />
        {isHero ? dict.note : dict.secureNote}
      </p>
    </form>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  dec,
  inc,
  className,
  labelClass,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  dec: string;
  inc: string;
  className: string;
  labelClass: string;
}) {
  const btn = "grid size-11 place-items-center rounded-full ring-1 ring-ink-55/60 transition hover:bg-ink/5 disabled:opacity-35";
  return (
    <div className={`${className} md:min-w-36`} role="group" aria-label={label}>
      <span className={labelClass}>{label}</span>
      <div className="flex items-center justify-between gap-2">
        <button type="button" className={btn} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`${dec} ${label}`}>
          <IconMinus size={16} />
        </button>
        <output className="min-w-6 text-center text-base font-semibold tabular-nums" aria-live="polite">
          {value}
        </output>
        <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`${inc} ${label}`}>
          <IconPlus size={16} />
        </button>
      </div>
    </div>
  );
}
