import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { SectionHeading } from "@/components/ui/section-heading";
import { GlowCard } from "@/components/motion-primitives/glow-card";

const IMAGES = ["/images/palms-sunset.webp", "/images/dinner.webp", "/images/spa.webp", "/images/longtail.webp", "/images/aerial.webp"];
// Bento: the pool is the feature tile on desktop.
const SPANS = ["md:col-span-2 md:row-span-2", "", "", "", ""];

/** Borderless photo tiles. Pointing at one slowly pushes the photo in and lifts its caption; a soft light follows the mouse. */
export function Experiences({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).experiences;
  return (
    <section id="experiences" aria-labelledby="exp-title" className="section-y">
      <div className="container-x">
        <SectionHeading id="exp-title" title={dict.title} />
        <ul className="grid auto-rows-[240px] gap-3 md:grid-cols-4 md:auto-rows-[260px]">
          {dict.items.map((item, i) => (
            <li key={item.title} className={SPANS[i] ?? ""}>
              <GlowCard className="h-full rounded-[1.5rem]" glow="rgba(255,255,255,.18)">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={IMAGES[i % IMAGES.length]}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 size-full object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-deep/85 via-deep/15 to-transparent transition-opacity duration-700 group-hover:opacity-90" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-paper transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1.5">
                  <h3 className={i === 0 ? "text-[clamp(1.9rem,3vw,2.6rem)]" : "text-2xl"}>{item.title}</h3>
                  <p className="mt-1 max-w-sm text-sm text-paper/85">{item.body}</p>
                  <span aria-hidden="true" className="pearl-line mt-3 block h-px w-0 transition-[width] duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:w-16" />
                </div>
              </GlowCard>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
