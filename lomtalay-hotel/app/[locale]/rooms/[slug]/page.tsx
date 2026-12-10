import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { locales, site } from "@/config/site";
import { formatPrice, getDictionary, isLocale } from "@/lib/i18n";
import { rooms } from "@/content/catalog";
import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { BookingDock } from "@/components/booking/booking-dock";
import { BookButton } from "@/components/booking/book-button";
import { IconArrow, IconCheck } from "@/components/ui/icons";

type Params = Promise<{ locale: string; slug: string }>;

export function generateStaticParams() {
  return locales.flatMap((locale) => rooms.map((r) => ({ locale, slug: r.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const room = rooms.find((r) => r.slug === slug);
  if (!isLocale(locale) || !room) return {};
  return {
    title: `${room.name[locale]} · ${site.name[locale]}`,
    description: room.description[locale],
    alternates: {
      canonical: `/${locale}/rooms/${slug}/`,
      languages: { th: `/th/rooms/${slug}/`, en: `/en/rooms/${slug}/` },
    },
    openGraph: { images: [room.images[0]] },
  };
}

/** Real, shareable page for each room (the home page dialog is an enhancement on top of this). */
export default async function RoomPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const room = rooms.find((r) => r.slug === slug);
  if (!isLocale(locale) || !room) notFound();
  const dict = getDictionary(locale).rooms;
  const other = locale === "th" ? "en" : "th";

  return (
    <>
      <Header locale={locale} altHref={`/${other}/rooms/${slug}/`} overlay={false} />
      <main id="main" className="pt-20 md:pt-24">
        <div className="container-x">
          <nav aria-label="Breadcrumb" className="py-4 text-sm text-ink-70">
            <a href={`/${locale}/#rooms`} className="inline-flex items-center gap-1 hover:text-ink">
              <IconArrow size={14} className="rotate-180" />
              {dict.allRooms}
            </a>
          </nav>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={room.images[0]} alt={room.name[locale]} fetchPriority="high" className="aspect-[16/9] w-full rounded-3xl object-cover md:aspect-[21/9]" />
          <div className="grid gap-10 py-10 md:grid-cols-[1.6fr_1fr] md:py-14">
            <div>
              <p className="eyebrow">{dict.eyebrow}</p>
              <h1 className="mt-2 text-[clamp(2.25rem,5vw,3.75rem)] [&:lang(th)]:text-[clamp(2.1rem,4.6vw,3.45rem)]">{room.name[locale]}</h1>
              <p className="mt-2 text-lg text-ink-70">{room.tagline[locale]}</p>
              <p className="mt-6 max-w-2xl">{room.description[locale]}</p>
              <h2 className="mt-10 font-sans text-base font-semibold">{dict.amenities}</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {room.amenities[locale].map((a) => (
                  <li key={a} className="flex items-center gap-2">
                    <IconCheck size={18} className="shrink-0 text-sea" />
                    {a}
                  </li>
                ))}
              </ul>
              {room.images[1] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={room.images[1]} alt="" loading="lazy" className="mt-10 aspect-[16/9] w-full rounded-3xl object-cover" />
              )}
            </div>
            <aside className="h-fit rounded-3xl bg-white p-6 ring-1 ring-line md:sticky md:top-28">
              <dl className="grid gap-3 text-sm">
                {[
                  [dict.size, `${room.sizeSqm} m²`],
                  [dict.guests, String(room.maxGuests)],
                  [dict.bed, room.bed[locale]],
                  [dict.view, room.view[locale]],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-line pb-2">
                    <dt className="text-ink-70">{k}</dt>
                    <dd className="text-right font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5">
                <span className="text-sm text-ink-70">{dict.from} </span>
                <strong className="font-display text-3xl tabular-nums">{formatPrice(room.priceFrom, locale)}</strong>
                <span className="text-sm text-ink-70">{dict.perNight}</span>
              </p>
              <p className="mt-1 text-xs text-ink-70">{dict.seasonNote}</p>
              <BookButton source={`room-page:${room.slug}`} className="btn-cta mt-5 w-full">
                {dict.bookRoom}
              </BookButton>
            </aside>
          </div>
        </div>
      </main>
      <Footer locale={locale} />
      <BookingDock locale={locale} />
    </>
  );
}
