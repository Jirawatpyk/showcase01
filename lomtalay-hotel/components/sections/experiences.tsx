import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { SectionHeading } from "@/components/ui/section-heading";
import { InView } from "@/components/motion-primitives/in-view";
import { GlowCard } from "@/components/motion-primitives/glow-card";

const IMAGES = ["/images/palms-sunset.webp", "/images/dinner.webp", "/images/spa.webp", "/images/longtail.webp", "/images/aerial.webp"];
// Bento layout: first tile is the large feature tile on desktop.
const SPANS = ["md:col-span-2 md:row-span-2", "", "", "", ""];

export function Experiences({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).experiences;
  return (
    <section id="experiences" aria-labelledby="exp-title" className="section-y">
      <div className="container-x">
        <SectionHeading id="exp-title" eyebrow={dict.eyebrow} title={dict.title} />
        <ul className="grid auto-rows-[220px] gap-4 md:grid-cols-4 md:auto-rows-[240px]">
          {dict.items.map((item, i) => (
            <InView as="li" key={item.title} delay={i * 0.05} className={SPANS[i] ?? ""}>
              <GlowCard className="h-full rounded-3xl" glow="rgba(255,255,255,.22)">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={IMAGES[i % IMAGES.length]} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <h3 className={i === 0 ? "text-3xl" : "text-xl"}>{item.title}</h3>
                  <p className="mt-1 text-sm text-white/90">{item.body}</p>
                </div>
              </GlowCard>
            </InView>
          ))}
        </ul>
      </div>
    </section>
  );
}
