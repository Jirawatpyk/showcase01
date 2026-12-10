"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { openBooking } from "@/lib/booking-events";
import { Magnetic } from "@/components/motion-primitives/magnetic";
import { IconClose, IconMenu } from "@/components/ui/icons";

interface HeaderProps {
  locale: Locale;
  /** Path of the same page in the other language, e.g. "/en/rooms/x/". */
  altHref: string;
  /** Home page has a hero photo behind the header (transparent until scrolled). */
  overlay?: boolean;
}

export function Header({ locale, altHref, overlay = true }: HeaderProps) {
  const dict = getDictionary(locale).nav;
  const [scrolled, setScrolled] = useState(!overlay);
  const [open, setOpen] = useState(false);
  const home = `/${locale}/`;
  const links = [
    { href: `${home}#rooms`, label: dict.rooms },
    { href: `${home}#offers`, label: dict.offers },
    { href: `${home}#reviews`, label: dict.reviews },
    { href: `${home}#experiences`, label: dict.experiences },
    { href: `${home}#location`, label: dict.location },
  ];

  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] transition-colors duration-300 ${solid ? "bg-sand/95 text-ink shadow-[0_1px_0_var(--color-line)] backdrop-blur" : "bg-gradient-to-b from-ink/55 to-transparent text-white"}`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-full focus:bg-sand focus:px-4 focus:py-2 focus:text-ink">
        {locale === "th" ? "ข้ามไปยังเนื้อหา" : "Skip to content"}
      </a>
      <div className="container-x flex h-16 items-center justify-between gap-4 md:h-20">
        <a href={home} className="font-display text-xl leading-none md:text-2xl">
          <span className="nowrap">{site.name[locale]}</span>
        </a>

        <nav aria-label={dict.menu} className="hidden items-center gap-7 text-[0.95rem] lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="underline-offset-8 hover:underline">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href={altHref} hrefLang={locale === "th" ? "en" : "th"} lang={locale === "th" ? "en" : "th"} className="grid min-h-11 min-w-11 place-items-center rounded-full px-2 text-sm font-semibold"
            // accessible name starts with the visible text (WCAG 2.5.3 Label in Name)
            aria-label={`${locale === "th" ? "EN" : "ไทย"} · ${dict.language}`}>
            {locale === "th" ? "EN" : "ไทย"}
          </a>
          <span className="hidden md:inline-flex">
            <Magnetic>
              <button type="button" className="btn-cta" onClick={() => openBooking({ source: "header" })}>
                {dict.book}
              </button>
            </Magnetic>
          </span>
          <button type="button" className="grid size-11 place-items-center rounded-full lg:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? dict.close : dict.menu} onClick={() => setOpen((v) => !v)}>
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label={dict.menu}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="border-t border-line bg-sand lg:hidden"
          >
            <ul className="container-x grid py-3">
              {[...links, { href: `${home}#faq`, label: dict.faq }].map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center border-b border-line text-lg">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
