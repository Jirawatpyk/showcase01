import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { Header } from "@/components/sections/header";
import { Hero } from "@/components/sections/hero";
import { Perks } from "@/components/sections/perks";
import { Rooms } from "@/components/sections/rooms";
import { Offers } from "@/components/sections/offers";
import { Reviews } from "@/components/sections/reviews";
import { DayStory } from "@/components/sections/day-story";
import { Experiences } from "@/components/sections/experiences";
import { Location } from "@/components/sections/location";
import { Faq } from "@/components/sections/faq";
import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/sections/footer";
import { BookingDock } from "@/components/booking/booking-dock";
import { JsonLd } from "@/components/seo/json-ld";
import { hotelJsonLd } from "@/lib/seo";

/**
 * Section order follows the guest's decision path (and the conversion review):
 * book bar + rating → perks → rooms → packages → reviews → the "feel" story → extras → practical info.
 */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const other = locale === "th" ? "en" : "th";

  return (
    <>
      <Header locale={locale} altHref={`/${other}/`} />
      <main id="main">
        <Hero locale={locale} />
        <Perks locale={locale} />
        <Rooms locale={locale} />
        <Offers locale={locale} />
        <Reviews locale={locale} />
        <DayStory locale={locale} />
        <Experiences locale={locale} />
        <Location locale={locale} />
        <Faq locale={locale} />
        <Contact locale={locale} />
      </main>
      <Footer locale={locale} />
      <BookingDock locale={locale} />
      <JsonLd data={hotelJsonLd(locale)} />
    </>
  );
}
