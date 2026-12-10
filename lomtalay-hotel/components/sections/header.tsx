"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { openBooking } from "@/lib/booking-events";
import { setScrollLocked } from "@/hooks/use-lenis";
import { useScrollDirection } from "@/hooks/use-scroll-direction";
import { Magnetic } from "@/components/motion-primitives/magnetic";

interface HeaderProps {
  locale: Locale;
  /** Path of the same page in the other language, e.g. "/en/rooms/x/". */
  altHref: string;
  /** Home page has a hero photo behind the header (transparent until scrolled). */
  overlay?: boolean;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Transparent over the hero, frosted limestone once scrolled, tucks away while reading down and
 * returns on any upward scroll. A pearl hairline at the bottom shows reading progress.
 */
export function Header({ locale, altHref, overlay = true }: HeaderProps) {
  const dict = getDictionary(locale).nav;
  const { scrolled, hidden } = useScrollDirection();
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const home = `/${locale}/`;
  const links = [
    { href: `${home}#rooms`, label: dict.rooms },
    { href: `${home}#offers`, label: dict.offers },
    { href: `${home}#reviews`, label: dict.reviews },
    { href: `${home}#experiences`, label: dict.experiences },
    { href: `${home}#location`, label: dict.location },
  ];
  const otherLabel = locale === "th" ? "EN" : "ไทย";

  useEffect(() => {
    if (!open) return;
    setScrollLocked(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      setScrollLocked(false);
    };
  }, [open]);

  const solid = !overlay || scrolled || open;
  const tuckedAway = hidden && !open;

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] transition-[transform,background-color,color,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
        tuckedAway ? "-translate-y-full" : "translate-y-0"
      } ${solid ? "bg-canvas/85 text-ink shadow-[0_1px_0_var(--color-rule)] backdrop-blur-xl backdrop-saturate-150" : "bg-transparent text-paper"}`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-paper focus:px-4 focus:py-2 focus:text-ink">
        {dict.skipToContent}
      </a>
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-6 md:h-20">
        <a href={home} className="group relative font-display text-[1.45rem] leading-none md:text-[1.7rem]" aria-label={site.name[locale]}>
          <span className="nowrap">{site.name[locale]}</span>
          <span aria-hidden="true" className="pearl-line absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100" />
        </a>

        <nav aria-label={dict.menu} className="hidden items-center gap-8 text-[0.95rem] lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="link-draw">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <a
            href={altHref}
            hrefLang={locale === "th" ? "en" : "th"}
            lang={locale === "th" ? "en" : "th"}
            aria-label={`${otherLabel}, ${dict.language}`}
            className="group relative grid min-h-11 min-w-11 place-items-center overflow-hidden rounded-full px-2 text-sm font-semibold"
          >
            <span className="transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-[220%]">{otherLabel}</span>
            <span aria-hidden="true" className="absolute translate-y-[220%] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0">
              {otherLabel}
            </span>
          </a>
          <span className="hidden md:inline-flex">
            <Magnetic>
              <button type="button" className={solid ? "btn-primary" : "btn-pearl"} onClick={() => openBooking({ source: "header" })}>
                {dict.book}
              </button>
            </Magnetic>
          </span>
          <button
            type="button"
            className="relative grid size-11 place-items-center rounded-full lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? dict.close : dict.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {/* two lines that cross into an X */}
            <motion.span aria-hidden="true" className="absolute h-[1.5px] w-5 rounded bg-current" animate={open ? { rotate: 45, y: 0 } : { rotate: 0, y: -4 }} transition={{ duration: 0.35, ease: EASE }} />
            <motion.span aria-hidden="true" className="absolute h-[1.5px] w-5 rounded bg-current" animate={open ? { rotate: -45, y: 0 } : { rotate: 0, y: 4 }} transition={{ duration: 0.35, ease: EASE }} />
          </button>
        </div>
      </div>

      {/* reading progress */}
      <motion.div aria-hidden="true" className="pearl-line absolute inset-x-0 bottom-0 h-[2px] origin-left" style={{ scaleX: progress, opacity: solid ? 1 : 0 }} />
    </header>

      {/* Rendered outside <header>: the header's transform/backdrop-filter would trap a fixed child. */}
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label={dict.menu}
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: EASE }}
            className="fixed inset-x-0 bottom-0 top-[calc(4.5rem+env(safe-area-inset-top))] z-[35] overflow-y-auto bg-deep text-canvas lg:hidden"
          >
            <ul className="container-x grid gap-1 pt-8">
              {[...links, { href: `${home}#faq`, label: dict.faq }].map((l, i) => (
                <motion.li key={l.href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.15 + i * 0.05, duration: 0.5, ease: EASE } }}>
                  <a href={l.href} onClick={() => setOpen(false)} className="flex min-h-14 items-center border-b border-canvas/10 font-display text-3xl font-light">
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div className="container-x mt-10" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.5 } }}>
              <button
                type="button"
                className="btn-pearl w-full"
                onClick={() => {
                  setOpen(false);
                  openBooking({ source: "mobile-menu" });
                }}
              >
                {dict.book}
              </button>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
