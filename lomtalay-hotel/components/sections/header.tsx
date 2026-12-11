"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { openBooking } from "@/lib/booking-events";
import { setScrollLocked } from "@/hooks/use-lenis";
import { useInertOutside } from "@/hooks/use-inert-outside";
import { useScrollDirection } from "@/hooks/use-scroll-direction";
import { Magnetic } from "@/components/motion-primitives/magnetic";
import { EASE_OUT_SOFT as EASE, DURATION, SPRING } from "@/lib/motion";
import { IconButton } from "@/components/ui/icon-button";
import { Button } from "@/components/ui/button";
interface HeaderProps {
  locale: Locale;
  /** Path of the same page in the other language, e.g. "/en/rooms/x/". */
  altHref: string;
  /** Home page has a hero photo behind the header (transparent until scrolled). */
  overlay?: boolean;
}


/**
 * Transparent over the hero, frosted limestone once scrolled, tucks away while reading down and
 * returns on any upward scroll. A pearl hairline at the bottom shows reading progress.
 */
export function Header({ locale, altHref, overlay = true }: HeaderProps) {
  const dict = getDictionary(locale).nav;
  const { scrolled, hidden } = useScrollDirection();
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, SPRING.follow);
  const home = `/${locale}/`;
  const links = [
    { href: `${home}#rooms`, label: dict.rooms },
    { href: `${home}#offers`, label: dict.offers },
    { href: `${home}#reviews`, label: dict.reviews },
    { href: `${home}#experiences`, label: dict.experiences },
    { href: `${home}#location`, label: dict.location },
  ];
  const otherLabel = locale === "th" ? "EN" : "ไทย";
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [focusInside, setFocusInside] = useState(false);
  // The menu only exists below lg: if the viewport grows past it (tablet rotation, window resize),
  // treat the menu as closed so its scroll lock and inert background are released.
  const isLg = useMediaQuery("(min-width: 1024px)");
  const menuOpen = open && !isLg;

  // everything but the header (which holds the toggle) and the menu itself is inert while open
  useInertOutside(menuOpen, navRef, () => [headerRef.current]);

  /**
   * Full-screen phone menu behaves as a modal: page scroll locked, everything behind it inert
   * (Tab can only reach the header and the menu), focus moves in, Esc closes and returns focus.
   */
  useEffect(() => {
    if (!menuOpen) return;
    setScrollLocked(true);
    const focusFirst = window.setTimeout(() => document.querySelector<HTMLElement>("#mobile-nav a")?.focus(), 80);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusFirst);
      window.removeEventListener("keydown", onKey);
      setScrollLocked(false);
    };
  }, [menuOpen]);

  const solid = !overlay || scrolled || menuOpen;
  // Never tuck the header away while it holds keyboard focus (WCAG 2.4.11 focus not obscured).
  const tuckedAway = hidden && !menuOpen && !focusInside;

  return (
    <>
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-(--z-header) pt-[env(safe-area-inset-top)] transition-[translate,scale,rotate,background-color,color,box-shadow] ease-out-soft ${
        tuckedAway ? "-translate-y-full" : "translate-y-0"
      } ${
        // keyboard focus brings it back at once, so the focused link is never still off-screen
        focusInside ? "duration-0" : "duration-500"
      } ${solid ? "bg-canvas/85 text-ink shadow-[0_1px_0_var(--color-rule)] backdrop-blur-xl backdrop-saturate-150" : "on-dark bg-transparent text-paper"}`}
      onFocusCapture={() => setFocusInside(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusInside(false);
      }}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-paper focus:px-4 focus:py-2 focus:text-ink">
        {dict.skipToContent}
      </a>
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-6 md:h-20">
        <a href={home} className="group relative font-display text-[1.45rem] leading-none md:text-[1.7rem]" aria-label={site.name[locale]}>
          <span className="nowrap">{site.name[locale]}</span>
          <span aria-hidden="true" className="pearl-line absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-700 ease-out-soft group-hover:scale-x-100" />
        </a>

        <nav aria-label={dict.menu} className="hidden items-center gap-8 text-meta lg:flex">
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
            <span className="transition-transform duration-500 ease-out-soft group-hover:-translate-y-[220%]">{otherLabel}</span>
            <span aria-hidden="true" className="absolute translate-y-[220%] transition-transform duration-500 ease-out-soft group-hover:translate-y-0">
              {otherLabel}
            </span>
          </a>
          <span className="hidden md:inline-flex">
            <Magnetic>
              <Button variant={solid ? "primary" : "pearl"} onClick={() => openBooking({ source: "header" })}>
                {dict.book}
              </Button>
            </Magnetic>
          </span>
          <div className="lg:hidden">
          <IconButton
            ref={menuButtonRef}
            tone="plain"
            className="relative"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            label={menuOpen ? dict.close : dict.menu}
            onClick={() => setOpen(!menuOpen)}
          >
            {/* two lines that cross into an X */}
            <motion.span aria-hidden="true" className="absolute h-[1.5px] w-5 rounded bg-current" animate={menuOpen ? { rotate: 45, y: 0 } : { rotate: 0, y: -4 }} transition={{ duration: DURATION.fast, ease: EASE }} />
            <motion.span aria-hidden="true" className="absolute h-[1.5px] w-5 rounded bg-current" animate={menuOpen ? { rotate: -45, y: 0 } : { rotate: 0, y: 4 }} transition={{ duration: DURATION.fast, ease: EASE }} />
          </IconButton>
          </div>
        </div>
      </div>

      {/* reading progress */}
      <motion.div aria-hidden="true" className="pearl-line pearl-live absolute inset-x-0 bottom-0 h-[2px] origin-left" style={{ scaleX: progress, opacity: solid ? 1 : 0 }} />
    </header>

      {/* Desktop/tablet: while the header is tucked away, its booking button stays where it was as a floating
          pill, so "book direct" is never more than one click away (phones have the bottom booking bar). */}
      <AnimatePresence>
        {tuckedAway && (
          <motion.div
            key="cta-pill"
            // Waits for the header to slide mostly out (its translate eases over 500 ms), and leaves
            // quickly when it slides back, so the two book buttons never sit on top of each other.
            initial={{ opacity: 0, y: -16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { ...SPRING.glide, delay: DURATION.instant } }}
            exit={{ opacity: 0, y: -16, scale: 0.92, transition: { duration: DURATION.instant, ease: EASE } }}
            className="fixed right-[max(1.25rem,calc((100vw-1280px)/2))] top-[calc(1rem+env(safe-area-inset-top))] z-(--z-header) hidden md:block"
          >
            {/* floats over light and dark sections alike: elevated gives the two-tone focus ring */}
            <Button elevated onClick={() => openBooking({ source: "floating-cta" })}>
              {dict.book}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rendered outside <header>: the header's transform/backdrop-filter would trap a fixed child. */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            ref={navRef}
            id="mobile-nav"
            aria-label={dict.menu}
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: DURATION.base, ease: EASE }}
            className="on-dark fixed inset-x-0 bottom-0 top-[calc(4.5rem+env(safe-area-inset-top))] z-(--z-menu) overflow-y-auto bg-deep text-canvas lg:hidden"
          >
            <ul className="container-x grid gap-1 pt-8">
              {[...links, { href: `${home}#faq`, label: dict.faq }].map((l, i) => (
                <motion.li key={l.href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.15 + i * 0.05, duration: DURATION.base, ease: EASE } }}>
                  <a href={l.href} onClick={() => setOpen(false)} className="flex min-h-14 items-center border-b border-canvas/10 font-display text-3xl font-light">
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div className="container-x mt-10" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.5 } }}>
              <Button
                variant="pearl"
                block
                onClick={() => {
                  setOpen(false);
                  openBooking({ source: "mobile-menu" });
                }}
              >
                {dict.book}
              </Button>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
