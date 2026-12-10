"use client";

import { useState } from "react";
import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { reviewSummary, reviews } from "@/content/catalog";
import type { Review } from "@/content/types";
import { SectionHeading } from "@/components/ui/section-heading";
import { AnimatedNumber } from "@/components/motion-primitives/animated-number";
import { IconPause, IconPlay, IconStar } from "@/components/ui/icons";

/**
 * Rating that counts up + an endless, pausable review strip (WCAG 2.2.2: moving content can be paused).
 * Reduced-motion users get a normal swipeable list instead.
 */
export function Reviews({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).reviews;
  const [paused, setPaused] = useState(false);
  const numLocale = locale === "th" ? "th-TH" : "en-US";

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="relative section-y overflow-hidden">
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <SectionHeading id="reviews-title" eyebrow={dict.eyebrow} title={dict.title} />
        <div className="mb-10 flex items-center gap-5 md:mb-14">
          <p className="font-display text-6xl leading-none tabular-nums">
            <AnimatedNumber value={reviewSummary.score} decimals={1} locale={numLocale} />
            <span className="text-2xl text-ink-70">/{reviewSummary.outOf}</span>
          </p>
          <p className="text-sm text-ink-70">
            {dict.basedOn} <AnimatedNumber value={reviewSummary.count} locale={numLocale} className="font-semibold text-ink" />
            <br />
            {reviewSummary.source}
          </p>
        </div>
      </div>

      <div className="marquee relative" data-paused={paused}>
        {/* two identical halves (each with trailing gap) so translateX(-50%) loops seamlessly */}
        <div className="marquee-track flex w-max">
          <div className="flex gap-5 pl-5">
            <ReviewSet items={reviews} />
          </div>
          <div className="marquee-dup flex gap-5 pl-5" aria-hidden="true">
            <ReviewSet items={reviews} />
          </div>
        </div>
      </div>

      <div className="container-x mt-6 flex items-center justify-between gap-4">
        <p className="text-xs text-ink-70">{dict.demoNote}</p>
        <button type="button" className="btn-ghost marquee-toggle !min-h-11 text-sm" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
          {paused ? <IconPlay size={16} /> : <IconPause size={16} />}
          {paused ? dict.play : dict.pause}
        </button>
      </div>
    </section>
  );
}

function ReviewSet({ items }: { items: Review[] }) {
  return (
    <>
      {items.map((r) => (
        <figure key={r.name} className="w-[min(82vw,360px)] shrink-0 snap-start rounded-3xl bg-white p-6 ring-1 ring-line">
          <div className="flex text-[#c9851f]" aria-label={`${r.rating}/5`}>
            {Array.from({ length: r.rating }, (_, i) => (
              <IconStar key={i} size={16} />
            ))}
          </div>
          <blockquote className="mt-3 text-[0.98rem]">“{r.text}”</blockquote>
          <figcaption className="mt-4 text-sm text-ink-70">
            <strong className="text-ink">{r.name}</strong> · {r.from} · {r.source}
          </figcaption>
        </figure>
      ))}
    </>
  );
}
