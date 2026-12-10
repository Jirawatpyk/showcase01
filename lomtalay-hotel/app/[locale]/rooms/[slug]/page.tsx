import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { locales, site } from "@/config/site";
import { formatPrice, getDictionary, isLocale } from "@/lib/i18n";
import { rooms } from "@/content/catalog";
import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { BookingDock } from "@/components/booking/booking-dock";
import { BookButton } from "@/components/booking/book-button";
import { IconCheck, IconChevron } from "@/components/ui/icons";
import { ParallaxImage } from "@/components/motion-primitives/parallax-image";
import { SkipSettleOnViewTransition } from "@/components/motion-primitives/skip-settle-on-view-transition";
import { JsonLd } from "@/components/seo/json-ld";
import { RoomGallery } from "@/components/rooms/room-gallery";
import { roomJsonLd } from "@/lib/seo";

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
      <SkipSettleOnViewTransition />
      <Header locale={locale} altHref={`/${other}/rooms/${slug}/`} overlay={false} />
      <main id="main" className="pt-20 md:pt-24">
        <div className="container-x">
          <nav aria-label="Breadcrumb" className="py-5 text-sm text-ink-soft">
            <a href={`/${locale}/#rooms`} className="group inline-flex items-center gap-1.5 hover:text-ink">
              <IconChevron dir="left" size={16} className="transition-transform duration-300 group-hover:-translate-x-1" />
              <span className="link-draw">{dict.allRooms}</span>
            </a>
          </nav>
          {/* view-transition-name matches the photo in the home page's room dialog, so opening the full page
              carries the photo across (and the TH/EN switch keeps it still). Parallax adds the window depth. */}
          <ParallaxImage
            src={room.images[0]}
            alt={room.name[locale]}
            amount={6}
            anchor="top"
            sizes="(min-width: 1344px) 1280px, 95vw"
            loading="eager"
            fetchPriority="high"
            className="relative aspect-[16/9] rounded-frame md:aspect-[21/9]"
            imgClassName="hero-settle"
            style={{ viewTransitionName: "room-photo" }}
          />
          <div className="grid gap-12 py-12 md:grid-cols-12 md:py-16">
            <div className="md:col-span-7">
              <h1 className="text-[clamp(2.6rem,6vw,4.6rem)] [&:lang(th)]:text-[clamp(2.4rem,5.4vw,4.1rem)]">{room.name[locale]}</h1>
              <p className="mt-3 text-xl text-ink-soft">{room.tagline[locale]}</p>
              <p className="mt-6 max-w-2xl">{room.description[locale]}</p>
              <h2 className="mt-12 font-sans text-sm font-semibold text-ink-soft">{dict.amenities}</h2>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {room.amenities[locale].map((a) => (
                  <li key={a} className="flex items-center gap-2">
                    <IconCheck size={18} className="shrink-0 text-tide" />
                    {a}
                  </li>
                ))}
              </ul>
              <RoomGallery images={room.images} name={room.name[locale]} locale={locale} />
            </div>
            <aside className="h-fit rounded-panel bg-paper p-7 ring-1 ring-rule md:sticky md:top-28 md:col-span-5">
              <dl className="grid gap-3 text-sm">
                {[
                  [dict.size, `${room.sizeSqm} m²`],
                  [dict.guests, String(room.maxGuests)],
                  [dict.bed, room.bed[locale]],
                  [dict.view, room.view[locale]],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-rule pb-2.5">
                    <dt className="text-ink-soft">{k}</dt>
                    <dd className="text-right font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6">
                <span className="text-sm text-ink-soft">{dict.from} </span>
                <strong className="font-display text-4xl font-light tabular-nums">{formatPrice(room.priceFrom, locale)}</strong>
                <span className="text-sm text-ink-soft">{dict.perNight}</span>
              </p>
              <p className="mt-2 text-xs text-ink-soft">{dict.seasonNote}</p>
              <BookButton source={`room-page:${room.slug}`} className="btn-primary mt-6 w-full">
                {dict.bookRoom}
              </BookButton>
            </aside>
          </div>
        </div>
      </main>
      <Footer locale={locale} />
      <BookingDock locale={locale} />
      <JsonLd data={roomJsonLd(room, locale)} />
    </>
  );
}
