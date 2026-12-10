import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { SectionHeading } from "@/components/ui/section-heading";
import { GlowCard } from "@/components/motion-primitives/glow-card";
import { ParallaxImage } from "@/components/motion-primitives/parallax-image";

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
              <GlowCard className="h-full rounded-panel" glow="rgba(255,255,255,.18)">
                <ParallaxImage
                  src={IMAGES[i % IMAGES.length]}
                  amount={5}
                  sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 100vw"}
                  className="absolute inset-0"
                  imgClassName="transition-transform duration-[1.6s] ease-out-soft group-hover:scale-[1.06]"
                />
                {/* scrim covers the caption band (bottom ~55%) solidly enough for white type even when the
                    drifting photo slides a bright area (tablecloth, sand) under it */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(to_top,rgb(8_42_43/0.9)_0%,rgb(8_42_43/0.72)_30%,rgb(8_42_43/0.28)_55%,transparent_75%)]"
                />
                <div className="absolute inset-x-0 bottom-0 p-6 text-paper transition-transform duration-700 ease-out-soft group-hover:-translate-y-1.5">
                  <h3 className={i === 0 ? "text-[clamp(1.9rem,3vw,2.6rem)]" : "text-2xl"}>{item.title}</h3>
                  <p className="mt-1 max-w-sm text-sm text-paper/85">{item.body}</p>
                  <span aria-hidden="true" className="pearl-line mt-3 block h-px w-0 transition-[width] duration-700 ease-out-soft group-hover:w-16" />
                </div>
              </GlowCard>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
