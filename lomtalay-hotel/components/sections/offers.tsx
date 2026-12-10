import type { Locale } from "@/config/site";
import { formatPrice, getDictionary } from "@/lib/i18n";
import { offers } from "@/content/catalog";
import { SectionHeading } from "@/components/ui/section-heading";
import { BorderBeam } from "@/components/motion-primitives/border-beam";
import { BookButton } from "@/components/booking/book-button";
import { IconCheck } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";

import { surfaceClass } from "@/components/ui/surface";
/**
 * Packages as a resort "menu" on a deep band — long rows you can compare at a glance
 * (what it is · what's included · price) instead of three identical cards.
 * Pointing at a row warms it and draws a pearl line along its top; the popular one carries a slow pearl glint.
 */
export function Offers({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).offers;
  return (
    <section id="offers" aria-labelledby="offers-title" className="on-dark section-y bg-deep text-canvas">
      <div className="container-x">
        <SectionHeading id="offers-title" title={dict.title} lede={dict.lede} tone="dark" />
        <ul className="grid gap-3">
          {offers.map((offer) => (
            <li
              key={offer.id}
              // featured = a tint surface; the others are bare rows that lift faintly on hover
              className={`group relative grid grid-cols-1 gap-6 transition-colors [&>*]:min-w-0 duration-500 md:grid-cols-12 md:items-center md:gap-8 md:p-8 ${
                offer.featured ? surfaceClass({ tone: "tint" }) : "rounded-panel p-6 hover:bg-canvas/[0.04]"
              }`}
            >
              {offer.featured ? (
                <BorderBeam duration={9} />
              ) : (
                <span
                  aria-hidden="true"
                  className="pearl-line absolute inset-x-8 top-0 h-px origin-left scale-x-0 opacity-70 transition-transform duration-700 ease-out-soft group-hover:scale-x-100"
                />
              )}

              <div className="md:col-span-4">
                {offer.featured && (
                  <Badge as="p" tone="highlight" size="sm" className="mb-2">
                    {dict.badge}
                  </Badge>
                )}
                <h3 className="text-h4 text-paper">{offer.title[locale]}</h3>
                <p className="mt-1 text-canvas/70">{offer.body[locale]}</p>
              </div>

              <div className="md:col-span-5">
                <p className="sr-only">{dict.includes}</p>
                <ul className="flex flex-wrap gap-2">
                  {offer.includes[locale].map((inc) => (
                    <Badge
                      key={inc}
                      as="li"
                      tone="outline"
                      size="md"
                      icon={<IconCheck size={14} className="text-foam" />}
                      className="group-hover:[--badge-ring:color-mix(in_srgb,var(--color-canvas)_30%,transparent)]"
                    >
                      {inc}
                    </Badge>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 md:col-span-3 md:flex-col md:items-end">
                <p className="nowrap text-right">
                  <strong className="font-display text-price font-light tabular-nums text-paper">{formatPrice(offer.price, locale)}</strong>
                  <span className="text-sm text-canvas/70">{offer.unit[locale]}</span>
                </p>
                <BookButton promo={offer.promo} source={`offer:${offer.id}`} offerId={offer.id} variant={offer.featured ? "pearl" : "quiet"}>
                  {dict.cta}
                </BookButton>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
