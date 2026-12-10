"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";

const IMAGES = ["/images/yoga.webp", "/images/longtail.webp", "/images/sunset-bar.webp", "/images/dinner.webp"];

/** Pre-built sky gradients, cross-faded by opacity (cheap for the GPU, no background interpolation). */
const SKIES = [
  "linear-gradient(180deg,#f6c9a4 0%,#f3dcc2 45%,#a9cfd3 100%)", // dawn
  "linear-gradient(180deg,#78c0d3 0%,#bfe2e4 55%,#f2efe4 100%)", // day
  "linear-gradient(180deg,#e9874f 0%,#c9605a 45%,#4b3458 100%)", // sunset
  "linear-gradient(180deg,#0b1d2a 0%,#13233d 55%,#0f2a33 100%)", // night
];

const PIN_QUERY = "(min-width: 900px) and (prefers-reduced-motion: no-preference)";

/**
 * Signature section: "a day at the resort".
 * Desktop: the section pins and the day scrolls sideways while the sky changes (≤ 250vh of scroll).
 * Mobile / reduced motion: a native swipeable row — no scroll hijacking.
 */
export function DayStory({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).day;
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(PIN_QUERY);
    const sync = () => setPinned(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // .day-wrap gets its 250vh height from CSS (same media query), so the page height is right
  // before hydration and #anchors below this section don't jump.
  return <div className="day-wrap">{pinned ? <Pinned dict={dict} /> : <Swipe dict={dict} />}</div>;
}

type DayDict = ReturnType<typeof getDictionary>["day"];

function Heading({ dict, color }: { dict: DayDict; color?: MotionValue<string> | string }) {
  return (
    <motion.div style={{ color }}>
      <p className="text-[0.8125rem] font-semibold opacity-80">{dict.eyebrow}</p>
      <h2 id="day-title" className="mt-2 text-[clamp(2rem,4.5vw,3.25rem)]">
        {dict.title}
      </h2>
    </motion.div>
  );
}

function Panel({ m, img, index, onFocus }: { m: DayDict["moments"][number]; img: string; index: number; onFocus?: () => void }) {
  return (
    <article
      tabIndex={0}
      // Keyboard focus only: a mouse click also focuses the panel and must not make the page jump.
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) onFocus?.();
      }} aria-label={`${m.time} ${m.title}`} className="relative w-[min(78vw,440px)] shrink-0 snap-center overflow-hidden rounded-3xl bg-sand text-ink shadow-xl shadow-ink/15 outline-offset-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img} alt="" loading="lazy" decoding="async" className="aspect-[4/3] max-h-[34svh] w-full object-cover" />
      <div className="p-5 md:p-6">
        <p className="font-display text-3xl tabular-nums text-sea">{m.time}</p>
        <h3 className="mt-1 text-2xl">{m.title}</h3>
        <p className="mt-2 text-ink-70">{m.body}</p>
        <p className="sr-only">
          {index + 1} / 4
        </p>
      </div>
    </article>
  );
}

function Swipe({ dict }: { dict: DayDict }) {
  return (
    <section aria-labelledby="day-title" className="section-y" style={{ background: SKIES[0] }}>
      <div className="container-x">
        <Heading dict={dict} color="var(--color-ink)" />
        <p className="mt-2 text-sm text-ink-70">{dict.hint} →</p>
      </div>
      <div className="relative mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none]">
        {dict.moments.map((m, i) => (
          <Panel key={m.time} m={m} img={IMAGES[i % IMAGES.length]} index={i} />
        ))}
      </div>
    </section>
  );
}

function Pinned({ dict }: { dict: DayDict }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  useEffect(() => {
    const measure = () => {
      if (trackRef.current) setDistance(Math.max(0, trackRef.current.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -distance]);
  const titleColor = useTransform(scrollYProgress, [0.45, 0.6], ["#0f2a33", "#ffffff"]);
  const sky1 = useTransform(scrollYProgress, [0.15, 0.35], [0, 1]);
  const sky2 = useTransform(scrollYProgress, [0.45, 0.65], [0, 1]);
  const sky3 = useTransform(scrollYProgress, [0.75, 0.92], [0, 1]);
  const skyOpacity = [1, sky1, sky2, sky3] as const;

  /** Keyboard users: tabbing to a panel scrolls the page so that panel is in view. */
  const focusPanel = (i: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const p = 0.05 + (i / (dict.moments.length - 1)) * 0.9;
    window.scrollTo({ top: el.offsetTop + total * p, behavior: "instant" as ScrollBehavior });
  };

  return (
    <section ref={sectionRef} aria-labelledby="day-title" className="relative h-full">
      {/* pt-20 clears the fixed header */}
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden pb-6 pt-20">
        {SKIES.map((bg, i) => (
          <motion.div key={i} aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: bg, opacity: skyOpacity[i] }} />
        ))}

        <div className="container-x flex items-end justify-between gap-6">
          <Heading dict={dict} color={titleColor} />
          <a href="#experiences" className="btn-ghost shrink-0 bg-sand/80 !text-ink backdrop-blur">
            {dict.skip}
          </a>
        </div>

        <motion.div ref={trackRef} style={{ x }} className="mt-6 flex w-max gap-8 pl-[max(5vw,calc((100vw-1200px)/2))] pr-[10vw]">
          {dict.moments.map((m, i) => (
            <Panel key={m.time} m={m} img={IMAGES[i % IMAGES.length]} index={i} onFocus={() => focusPanel(i)} />
          ))}
        </motion.div>

        <div className="container-x mt-6" aria-hidden="true">
          <div className="h-1 overflow-hidden rounded-full bg-ink/15">
            <motion.div className="h-full origin-left rounded-full bg-sunset" style={{ scaleX: scrollYProgress }} />
          </div>
        </div>
      </div>
    </section>
  );
}
