import type { Locale } from "@/config/site";
import { formatPrice, getDictionary } from "@/lib/i18n";
import { offers } from "@/content/catalog";
import { SectionHeading } from "@/components/ui/section-heading";
import { InView } from "@/components/motion-primitives/in-view";
import { BorderBeam } from "@/components/motion-primitives/border-beam";
import { BookButton } from "@/components/booking/book-button";
import { IconCheck } from "@/components/ui/icons";

export function Offers({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).offers;
  return (
    <section id="offers" aria-labelledby="offers-title" className="section-y bg-sand-2/60">
      <div className="container-x">
        <SectionHeading id="offers-title" eyebrow={dict.eyebrow} title={dict.title} />
        <ul className="grid gap-6 md:grid-cols-3">
          {offers.map((offer, i) => (
            <InView as="li" key={offer.id} delay={i * 0.08} className={`relative flex flex-col rounded-3xl p-7 ${offer.featured ? "bg-ink text-white md:-my-4 md:py-11" : "bg-white ring-1 ring-line"}`}>
              {offer.featured && (
                <>
                  <BorderBeam duration={7} />
                  <span className="absolute -top-3 left-7 rounded-full bg-sunset px-3 py-1 text-xs font-semibold text-ink">{dict.badge}</span>
                </>
              )}
              <h3 className="text-2xl">{offer.title[locale]}</h3>
              <p className={`mt-2 ${offer.featured ? "text-white/80" : "text-ink-70"}`}>{offer.body[locale]}</p>
              <ul className="mt-5 grid gap-2 text-[0.95rem]">
                {offer.includes[locale].map((inc) => (
                  <li key={inc} className="flex items-start gap-2">
                    <IconCheck size={18} className={`mt-1 shrink-0 ${offer.featured ? "text-sea-light" : "text-sea"}`} />
                    {inc}
                  </li>
                ))}
              </ul>
              <p className="mt-auto pt-7">
                <strong className="font-display text-3xl tabular-nums">{formatPrice(offer.price, locale)}</strong>
                <span className={offer.featured ? "text-white/80" : "text-ink-70"}>{offer.unit[locale]}</span>
              </p>
              <BookButton
                promo={offer.promo}
                source={`offer:${offer.id}`}
                offerId={offer.id}
                className={offer.featured ? "btn-cta mt-4 w-full !bg-sunset !text-ink hover:!brightness-95" : "btn-ghost mt-4 w-full"}
              >
                {dict.cta}
              </BookButton>
            </InView>
          ))}
        </ul>
      </div>
    </section>
  );
}
