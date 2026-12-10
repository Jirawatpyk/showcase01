"use client";

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { Photo } from "@/components/ui/photo";
import { EASE_OUT_SOFT as EASE, DURATION } from "@/lib/motion";

import { Button } from "@/components/ui/button";
import { surfaceClass } from "@/components/ui/surface";
const IMAGES = ["/images/yoga.webp", "/images/longtail.webp", "/images/sunset-bar.webp", "/images/dinner.webp"];

/** Pre-built sky gradients, cross-faded by opacity (cheap for the GPU, no background interpolation). */
const SKIES = [
  "linear-gradient(180deg,#f3cfb0 0%,#efe2cf 45%,#b9d9d6 100%)", // dawn
  "linear-gradient(180deg,#86c6d4 0%,#c8e6e6 55%,#edf1ee 100%)", // day
  "linear-gradient(180deg,#e58e5b 0%,#c86a5c 40%,#4a3557 100%)", // sunset
  "linear-gradient(180deg,#06161d 0%,#0b2233 55%,#082a2b 100%)", // night
];

/** Deterministic star field (same on server and client). */
const STARS = Array.from({ length: 46 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 9301 + n * 49297) * 233280) % 1 + 1) % 1;
  return { x: r(1) * 100, y: r(2) * 58, s: 1 + r(3) * 1.8, d: r(4) * 4 };
});

const PIN_QUERY = "(min-width: 900px) and (prefers-reduced-motion: no-preference)";

/**
 * The page's signature moment: "a day at the resort".
 * Desktop: the section pins; the day slides sideways while the sky moves from dawn to night, the sun arcs
 * across and sets, the moon rises and stars come out (240vh of scroll, with a skip link and progress bar).
 * Phones / reduced motion: a native swipeable row — no scroll hijacking.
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

  // .day-wrap gets its pinned height from CSS (same media query), so the page height is right
  // before hydration and #anchors below this section don't jump.
  return <div className="day-wrap">{pinned ? <Pinned dict={dict} /> : <Swipe dict={dict} />}</div>;
}

type DayDict = ReturnType<typeof getDictionary>["day"];

function Panel({
  m,
  img,
  index,
  total,
  onFocus,
  drift,
}: {
  m: DayDict["moments"][number];
  img: string;
  index: number;
  total: number;
  onFocus?: () => void;
  /** Horizontal image-in-frame parallax (pinned mode): the photo slides against the moving track. */
  drift?: MotionValue<string>;
}) {
  return (
    <article
      tabIndex={0}
      // Keyboard focus only: a mouse click also focuses the panel and must not make the page jump.
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) onFocus?.();
      }}
      aria-label={`${m.time} ${m.title}`}
      className={`group relative w-[min(80vw,420px)] shrink-0 snap-center overflow-hidden outline-offset-4 ${surfaceClass({ elevation: "card", padding: "none" })}`}
    >
      <div className="overflow-hidden">
        {/* oversized horizontally when drifting, so the slide never shows an edge */}
        <motion.div style={drift ? { x: drift, scale: 1.1 } : undefined}>
          <Photo src={img} sizes="min(80vw, 420px)" className="aspect-[4/3] max-h-[32svh] w-full object-cover transition-transform duration-(--duration-photo) ease-out-soft group-hover:scale-105" />
        </motion.div>
      </div>
      <div className="p-6">
        <p className="font-display text-3xl font-light tabular-nums text-tide">{m.time}</p>
        <h3 className="mt-1 text-2xl">{m.title}</h3>
        <p className="mt-2 text-ink-soft">{m.body}</p>
        <p className="sr-only">
          {index + 1} / {total}
        </p>
      </div>
    </article>
  );
}

/**
 * A panel in the pinned track: its photo drifts from +4.5% to −4.5% (inside a 1.1× crop) across the stretch of scroll where
 * the panel crosses the screen, against the direction the track moves — a window you walk past.
 */
function PinnedPanel({ progress, ...props }: React.ComponentProps<typeof Panel> & { progress: MotionValue<number> }) {
  const reduce = useReducedMotion() ?? false;
  const centre = 0.05 + (props.index / Math.max(1, props.total - 1)) * 0.9;
  const drift = useTransform(progress, [centre - 0.5, centre + 0.5], reduce ? ["0%", "0%"] : ["4.5%", "-4.5%"]);
  return <Panel {...props} drift={drift} />;
}

function Heading({ dict, color }: { dict: DayDict; color?: MotionValue<string> | string }) {
  return (
    // colour switches in one step (with a short CSS fade) — see titleColor in <Pinned>
    <motion.div style={{ color }} className="transition-colors duration-500">
      <h2 id="day-title" className="text-h2">
        {dict.title}
      </h2>
      <p className="mt-2 max-w-md">{dict.lede}</p>
    </motion.div>
  );
}

function Swipe({ dict }: { dict: DayDict }) {
  return (
    <section aria-labelledby="day-title" className="section-y" style={{ background: SKIES[0] }}>
      <div className="container-x">
        <Heading dict={dict} color="var(--color-ink)" />
        <p className="mt-4 text-sm text-ink-soft">{dict.hint}</p>
      </div>
      <div className="relative mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-6 [scrollbar-width:none]">
        {dict.moments.map((m, i) => (
          <Panel key={m.time} m={m} img={IMAGES[i % IMAGES.length]} index={i} total={dict.moments.length} />
        ))}
      </div>
    </section>
  );
}

/** Karst islands on the horizon — the silhouette darkens towards night. */
function Horizon({ progress }: { progress: MotionValue<number> }) {
  const fill = useTransform(progress, [0, 0.5, 0.75, 1], ["#2f5f5c", "#3a6b67", "#3a2a40", "#04141a"]);
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 -z-10 h-[22svh] w-full">
      <motion.path
        style={{ fill }}
        // steep, tower-like limestone karsts rising from a flat sea line
        d="M0 200V172L60 168C82 164 90 92 110 72 124 58 140 62 150 92 160 122 170 160 190 166L300 169C320 168 330 112 345 82 356 62 372 60 380 92 388 122 392 160 410 167L560 171C580 170 590 132 600 104 610 78 628 72 640 98 650 118 656 160 680 167L860 170C880 168 890 62 915 40 935 24 952 30 960 70 968 110 975 160 1000 167L1150 171C1170 169 1180 122 1195 102 1210 84 1225 92 1232 117 1240 142 1245 163 1265 169L1440 173V200Z"
        opacity={0.9}
      />
    </svg>
  );
}

function Pinned({ dict }: { dict: DayDict }) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [moment, setMoment] = useState(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const total = dict.moments.length;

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

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const i = Math.min(total - 1, Math.max(0, Math.round(((p - 0.05) / 0.9) * (total - 1))));
    setMoment((cur) => (cur === i ? cur : i));
  });

  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -distance]);
  // Ink while the sky is light (dawn → full sunset: ≥5:1), paper once night starts covering it.
  // A single switch point instead of a colour blend — a blend passes through a grey that's unreadable
  // on any sky (measured ~1.2:1). At 0.765 both colours still clear 3:1 for this large heading.
  const titleColor = useTransform<number, string>(scrollYProgress, (p) => (p < 0.765 ? "var(--color-ink)" : "var(--color-paper)"));
  const sky1 = useTransform(scrollYProgress, [0.12, 0.32], [0, 1]);
  const sky2 = useTransform(scrollYProgress, [0.48, 0.66], [0, 1]);
  const sky3 = useTransform(scrollYProgress, [0.74, 0.9], [0, 1]);
  const skyOpacity = [1, sky1, sky2, sky3] as const;

  // Sun: rises left, crosses the zenith, sets right; then the moon rises.
  const sunAngle = useTransform(scrollYProgress, [0.02, 0.78], [Math.PI * 0.95, Math.PI * 0.05]);
  const sunX = useTransform(sunAngle, (a) => `${50 + Math.cos(a) * 44}vw`);
  const sunY = useTransform(sunAngle, (a) => `${62 - Math.sin(a) * 46}svh`);
  const sunColor = useTransform(scrollYProgress, [0, 0.3, 0.6, 0.76], ["#ffe7c2", "#fff6e0", "#ffc27a", "#ff8a4c"]);
  const sunOpacity = useTransform(scrollYProgress, [0.72, 0.8], [1, 0]);
  const moonOpacity = useTransform(scrollYProgress, [0.8, 0.9], [0, 1]);
  const moonY = useTransform(scrollYProgress, [0.8, 1], ["16svh", "5svh"]);
  const starsOpacity = useTransform(scrollYProgress, [0.78, 0.95], [0, 1]);

  /** Keyboard users: tabbing to a panel scrolls the page so that panel is in view. */
  const focusPanel = (i: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    const p = 0.05 + (i / (total - 1)) * 0.9;
    window.scrollTo({ top: top + span * p, behavior: "instant" as ScrollBehavior });
  };

  return (
    // sunset/night skies are dark: switch the focus ring to foam (see .on-dark in globals.css)
    <section ref={sectionRef} aria-labelledby="day-title" className={`relative h-full ${moment >= 2 ? "on-dark" : ""}`}>
      {/* pt clears the fixed header */}
      <div className="sticky top-0 isolate flex h-svh flex-col justify-center overflow-hidden pb-8 pt-24">
        {SKIES.map((bg, i) => (
          <motion.div key={i} aria-hidden="true" className="absolute inset-0 -z-30" style={{ background: bg, opacity: skyOpacity[i] }} />
        ))}

        {/* stars */}
        <motion.div aria-hidden="true" className="absolute inset-0 -z-20" style={{ opacity: starsOpacity }}>
          {STARS.map((s, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-white motion-safe:animate-[twinkle_3.6s_ease-in-out_infinite]"
              style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` }}
            />
          ))}
        </motion.div>

        {/* sun */}
        <motion.div aria-hidden="true" className="absolute left-0 top-0 -z-20" style={{ x: sunX, y: sunY, opacity: sunOpacity }}>
          <motion.span
            className="block size-24 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[1px]"
            style={{ background: sunColor, boxShadow: "0 0 80px 30px rgb(255 214 160 / 0.45)" }}
          />
        </motion.div>
        {/* moon */}
        <motion.div aria-hidden="true" className="absolute left-[58vw] top-0 -z-20" style={{ y: moonY, opacity: moonOpacity }}>
          <span className="block size-16 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fbfaf5,#d9e3e4_60%,#b7c6c8)] shadow-[0_0_60px_10px_rgb(220_235_236/0.35)]" />
        </motion.div>

        <Horizon progress={scrollYProgress} />

        <div className="container-x flex items-end justify-between gap-6">
          <Heading dict={dict} color={titleColor} />
          <div className="flex shrink-0 items-center gap-4">
            {/* current time of day */}
            <motion.p style={{ color: titleColor }} className="hidden font-display transition-colors duration-500 text-4xl font-light tabular-nums md:block" aria-hidden="true">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={moment} initial={{ y: "60%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-60%", opacity: 0 }} transition={{ duration: DURATION.base, ease: EASE }} className="inline-block">
                  {dict.moments[moment].time}
                </motion.span>
              </AnimatePresence>
            </motion.p>
            <Button href="#experiences" variant="glass">
              {dict.skip}
            </Button>
          </div>
        </div>

        <motion.div ref={trackRef} style={{ x }} className="mt-8 flex w-max gap-8 pl-[max(5vw,calc((100vw-1280px)/2))] pr-[10vw]">
          {dict.moments.map((m, i) => (
            <PinnedPanel key={m.time} m={m} img={IMAGES[i % IMAGES.length]} index={i} total={total} progress={scrollYProgress} onFocus={() => focusPanel(i)} />
          ))}
        </motion.div>

        <div className="container-x mt-8" aria-hidden="true">
          <div className="h-[2px] overflow-hidden rounded-full bg-ink/15">
            <motion.div className="pearl-line h-full origin-left rounded-full" style={{ scaleX: scrollYProgress }} />
          </div>
        </div>
      </div>
    </section>
  );
}
