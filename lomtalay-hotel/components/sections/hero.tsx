import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { reviewSummary } from "@/content/catalog";
import { BookingForm } from "@/components/booking/booking-form";
import { IconPin, IconStar } from "@/components/ui/icons";
import { HeroBackdrop, HeroCopyDepth } from "./hero-depth";

/**
 * The page's one orchestrated entrance (pure CSS, so it starts before JS):
 * the photo settles from a slight zoom and desaturation, the headline rises line by line out of a mask,
 * then the subtitle and the booking panel float up. Reduced-motion users get the final state at once.
 * On top of that, the backdrop has depth (see hero-depth.tsx): photo, haze and near karsts move at
 * different speeds on scroll and against the mouse.
 */
export function Hero({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const lines = dict.hero.titleLines;
  return (
    <section id="top" className="on-dark relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden text-paper">
      {/* photo, haze, scrim and near karsts — the layered depth (client) */}
      <HeroBackdrop />

      <div className="container-x grid gap-10 pb-8 pt-36 md:pb-14 lg:grid-cols-12 lg:items-end lg:gap-8">
        <HeroCopyDepth className="lg:col-span-7">
          <p className="float-up flex items-center gap-2 text-[0.95rem] text-paper/85" style={{ "--d": "0.2s" } as React.CSSProperties}>
            <IconPin size={16} />
            {dict.hero.place}
          </p>
          <h1 className="mt-4 text-[clamp(2.9rem,6.6vw,6rem)] [&:lang(th)]:text-[clamp(2.7rem,7.4vw,6.6rem)]">
            {lines.map((line, i) => (
              <span key={line} className="line-mask">
                <span style={{ "--d": `${0.25 + i * 0.14}s` } as React.CSSProperties}>{line}</span>
              </span>
            ))}
          </h1>
          <p className="float-up mt-6 max-w-[34rem] text-lg text-paper/85" style={{ "--d": "0.65s" } as React.CSSProperties}>
            {dict.hero.subtitle}
          </p>
          <a
            href="#reviews"
            className="float-up group mt-7 inline-flex items-center gap-3 rounded-full py-2 pr-4 text-sm text-paper/90"
            style={{ "--d": "0.8s" } as React.CSSProperties}
          >
            <span className="flex text-gold transition-transform duration-500 group-hover:scale-110">
              {Array.from({ length: 5 }, (_, i) => (
                <IconStar key={i} size={15} />
              ))}
            </span>
            <span className="link-draw">
              <strong className="font-semibold tabular-nums">
                {reviewSummary.score}/{reviewSummary.outOf}
              </strong>{" "}
              {dict.hero.ratingLabel} ({reviewSummary.count.toLocaleString(locale === "th" ? "th-TH" : "en-US")})
            </span>
          </a>
        </HeroCopyDepth>

        <div id="booking" className="float-up text-ink lg:col-span-5" style={{ "--d": "0.7s" } as React.CSSProperties}>
          <BookingForm locale={locale} source="hero" />
        </div>
      </div>
    </section>
  );
}
