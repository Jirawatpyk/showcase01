import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { reviewSummary } from "@/content/catalog";
import { BookingForm } from "@/components/booking/booking-form";
import { IconStar } from "@/components/ui/icons";

/**
 * The headline and photo are the LCP elements: they render immediately (no entrance animation),
 * the photo only gets a slow one-off CSS zoom.
 */
export function Hero({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <section id="top" className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden text-white">
      <picture>
        <source media="(max-width: 767px)" srcSet="/images/hero-sm.webp" />
        <img src="/images/hero.webp" alt="" fetchPriority="high" decoding="async" className="kenburns absolute inset-0 -z-20 size-full object-cover" />
      </picture>
      {/* scrim keeps text readable on any photo */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/85 via-ink/35 to-ink/10" />

      <div className="container-x pb-6 pt-32 md:pb-10">
        <p className="eyebrow !text-white/90">{dict.hero.eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-[clamp(2.6rem,7vw,5.5rem)] [&:lang(th)]:text-[clamp(2.4rem,6.4vw,5rem)]">{dict.hero.title}</h1>
        <p className="mt-4 max-w-xl text-lg text-white/90">{dict.hero.subtitle}</p>

        <a href="#reviews" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm backdrop-blur hover:bg-white/25">
          <span className="flex text-[#f4c27a]">
            {Array.from({ length: 5 }, (_, i) => (
              <IconStar key={i} size={14} />
            ))}
          </span>
          <strong className="tabular-nums">
            {reviewSummary.score}/{reviewSummary.outOf}
          </strong>
          <span className="text-white/85">
            · {dict.hero.ratingLabel} ({reviewSummary.count.toLocaleString(locale === "th" ? "th-TH" : "en-US")})
          </span>
        </a>

        <div id="booking" className="mt-8 text-ink">
          <BookingForm locale={locale} source="hero" />
        </div>
      </div>
    </section>
  );
}
