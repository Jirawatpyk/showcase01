import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { reviewSummary } from "@/content/catalog";
import { BookingForm } from "@/components/booking/booking-form";
import { IconPin, IconStar } from "@/components/ui/icons";

/**
 * The page's one orchestrated entrance (pure CSS, so it starts before JS):
 * the photo settles from a slight zoom and desaturation, the headline rises line by line out of a mask,
 * then the subtitle and the booking panel float up. Reduced-motion users get the final state at once.
 */
export function Hero({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const lines = dict.hero.titleLines;
  return (
    <section id="top" className="on-dark relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden text-paper">
      <picture>
        <source media="(max-width: 767px)" srcSet="/images/hero-sm.webp" />
        <img src="/images/hero.webp" alt="" fetchPriority="high" decoding="async" className="hero-settle absolute inset-0 -z-20 size-full object-cover" />
      </picture>
      {/* scrim: deep lagoon from the bottom so type and the booking panel always read */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(8_42_43/0.92)_0%,rgb(8_42_43/0.55)_38%,rgb(8_42_43/0.1)_70%,rgb(8_42_43/0.35)_100%)]" />

      <div className="container-x grid gap-10 pb-8 pt-36 md:pb-14 lg:grid-cols-12 lg:items-end lg:gap-8">
        <div className="lg:col-span-7">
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
        </div>

        <div id="booking" className="float-up text-ink lg:col-span-5" style={{ "--d": "0.7s" } as React.CSSProperties}>
          <BookingForm locale={locale} source="hero" />
        </div>
      </div>
    </section>
  );
}
