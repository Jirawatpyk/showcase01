"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { reviewSummary, reviews } from "@/content/catalog";
import { SectionHeading } from "@/components/ui/section-heading";
import { AnimatedNumber } from "@/components/motion-primitives/animated-number";
import { IconChevron, IconStar } from "@/components/ui/icons";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * One guest's words at a time, set large — calmer and more legible than a ticker.
 * Change with the arrow buttons, the ← / → keys, the position dots, or by swiping the quote.
 * Nothing moves on its own.
 */
export function Reviews({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).reviews;
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  const n = reviews.length;
  const go = (delta: number) => setState(([i]) => [(i + delta + n) % n, delta]);
  const jump = (to: number) => setState(([i]) => [to, to >= i ? 1 : -1]);
  const r = reviews[index];
  const numLocale = locale === "th" ? "th-TH" : "en-US";

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="section-y bg-canvas-2/70">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <SectionHeading id="reviews-title" title={dict.title} className="!mb-8" />
          <p className="font-display text-[clamp(4.5rem,9vw,7rem)] font-light leading-none tabular-nums">
            <AnimatedNumber value={reviewSummary.score} decimals={1} locale={numLocale} />
            <span className="text-[0.35em] text-ink-soft">/{reviewSummary.outOf}</span>
          </p>
          <p className="mt-3 text-ink-soft">
            {dict.basedOn} <AnimatedNumber value={reviewSummary.count} locale={numLocale} className="font-semibold text-ink" /> ({reviewSummary.source})
          </p>
          <p className="mt-6 text-xs text-ink-soft">{dict.demoNote}</p>
        </div>

        <div
          className="lg:col-span-8"
          role="group"
          aria-roledescription="carousel"
          aria-label={dict.title}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
        >
          {/* Stable live region: the animated figures are replaced on every change (and briefly overlap),
              so announcements come from this one element that always exists. */}
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {dict.position(index + 1, n)}: “{r.text}” {r.name}, {r.from}
          </p>
          <div className="relative min-h-[17rem] overflow-hidden md:min-h-[15rem]">
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.figure
                key={index}
                custom={dir}
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: d * 60, filter: "blur(4px)" }),
                  center: { opacity: 1, x: 0, filter: "blur(0px)" },
                  exit: (d: number) => ({ opacity: 0, x: d * -60, filter: "blur(4px)" }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.6, ease: EASE }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) go(1);
                  else if (info.offset.x > 60) go(-1);
                }}
                className="cursor-grab touch-pan-y active:cursor-grabbing"
              >
                <div className="flex gap-1 text-ink" aria-label={`${r.rating}/5`} role="img">
                  {Array.from({ length: r.rating }, (_, i) => (
                    <IconStar key={i} size={16} />
                  ))}
                </div>
                <blockquote className="mt-5 font-display text-[clamp(1.6rem,3vw,2.5rem)] font-light leading-snug [&:lang(th)]:leading-[1.45]">“{r.text}”</blockquote>
                <figcaption className="mt-6 text-ink-soft">
                  <strong className="font-semibold text-ink">{r.name}</strong>, {r.from} <span className="text-sm">({r.source})</span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="mt-10 flex items-center justify-between gap-6">
            <div className="flex items-center gap-1" role="group" aria-label={dict.position(index + 1, n)}>
              {reviews.map((rev, i) => (
                <button
                  key={rev.name}
                  type="button"
                  onClick={() => jump(i)}
                  aria-label={dict.position(i + 1, n)}
                  aria-current={i === index}
                  // ≥ 28×44px hit area around a thin dash (WCAG 2.5.8 target size)
                  className="grid h-11 min-w-7 place-items-center px-0.5"
                >
                  <span className={`block h-[3px] rounded-full transition-all duration-500 ease-out-soft ${i === index ? "w-10 bg-ink" : "w-4 bg-rule-strong/50 hover:bg-rule-strong"}`} />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => go(-1)} aria-label={dict.prev} className="btn-quiet !min-h-12 !w-12 !px-0">
                <IconChevron dir="left" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label={dict.next} className="btn-primary !min-h-12 !w-12 !px-0">
                <IconChevron />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
