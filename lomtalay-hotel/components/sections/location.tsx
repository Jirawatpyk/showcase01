import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { InView } from "@/components/motion-primitives/in-view";
import { IconPin } from "@/components/ui/icons";

/** No embedded map iframe: faster page and no third-party cookies before consent. */
export function Location({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).location;
  return (
    <section id="location" aria-labelledby="loc-title" className="section-y bg-ink text-white">
      <div className="container-x grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-[0.8125rem] font-semibold text-sea-light">{dict.eyebrow}</p>
          <h2 id="loc-title" className="mt-2 text-[clamp(2rem,4.5vw,3.25rem)]">
            {dict.title}
          </h2>
          <p className="mt-4 max-w-lg text-white/85">{dict.body}</p>
          <address className="mt-4 not-italic text-white/85">
            {site.address.street}, {site.address.locality}, {site.address.region} {site.address.postalCode}
          </address>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {dict.items.map((it, i) => (
              <InView as="li" key={it.place} delay={i * 0.05} className="flex items-center justify-between gap-4 rounded-2xl bg-white/8 px-5 py-4 ring-1 ring-white/15">
                <span>{it.place}</span>
                <strong className="nowrap text-sea-light">{it.time}</strong>
              </InView>
            ))}
          </ul>
          <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-sand px-5 font-semibold text-ink hover:bg-white">
            <IconPin />
            {dict.openMap}
          </a>
        </div>
        <InView className="relative overflow-hidden rounded-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/beach-cliffs.webp" alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
        </InView>
      </div>
    </section>
  );
}
