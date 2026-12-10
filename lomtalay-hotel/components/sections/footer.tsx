import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";

/** Deep footer closing on the wordmark set edge to edge — the type itself is the ornament; the tide
 *  rises through it as the page ends (.tide-text, scroll-driven, globals.css). */
export function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const year = new Date().getFullYear();
  return (
    <footer className="on-dark overflow-clip bg-deep pb-28 pt-20 text-canvas/80 md:pb-12">
      <div className="container-x grid gap-10 md:grid-cols-12">
        <div className="md:col-span-6">
          <p className="max-w-sm text-sm">
            {site.address.street}, {site.address.locality}, {site.address.region} {site.address.postalCode}
          </p>
          <p className="mt-3 text-sm">
            {dict.footer.license} {site.hotelLicense}
            <br />
            {site.legalName}
          </p>
        </div>
        <nav aria-label={dict.nav.menu} className="grid content-start gap-2.5 text-sm md:col-span-3">
          {(["rooms", "offers", "reviews", "location", "faq"] as const).map((k) => (
            <a key={k} href={`/${locale}/#${k}`} className="link-draw w-fit hover:text-paper">
              {dict.nav[k]}
            </a>
          ))}
        </nav>
        <div className="grid content-start gap-2.5 text-sm md:col-span-3">
          <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="link-draw w-fit hover:text-paper">
            Instagram
          </a>
          <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" className="link-draw w-fit hover:text-paper">
            Facebook
          </a>
          <span>{dict.footer.privacy}</span>
        </div>
      </div>

      <p aria-hidden="true" className="tide-text container-x mt-16 select-none pb-[0.14em] font-display text-wordmark font-light leading-[0.9] tracking-[-0.03em] text-transparent [-webkit-text-stroke:1px_color-mix(in_srgb,var(--color-foam)_35%,transparent)] transition-colors duration-[1.2s] hover:text-canvas/[0.06]">
        {site.shortName}
      </p>

      <div className="container-x mt-8 border-t border-canvas/10 pt-6 text-xs text-canvas/60">
        {site.demo && <p className="mb-2 text-foam">{dict.footer.demo}</p>}
        <p>
          © {year} {site.name.en}. {dict.footer.rights}.
        </p>
      </div>
    </footer>
  );
}
