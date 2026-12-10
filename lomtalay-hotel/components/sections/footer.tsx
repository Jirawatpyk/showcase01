import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";

export function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const year = new Date().getFullYear();
  return (
    <footer className="bg-ink pb-28 pt-14 text-white/85 md:pb-14">
      <div className="container-x grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl text-white">{site.name[locale]}</p>
          <p className="mt-2 text-sm">
            {site.address.street}, {site.address.locality}, {site.address.region} {site.address.postalCode}
          </p>
          <p className="mt-2 text-sm">
            {dict.footer.license} {site.hotelLicense}
            <br />
            {site.legalName}
          </p>
        </div>
        <nav aria-label={dict.nav.menu} className="grid content-start gap-2 text-sm">
          {(["rooms", "offers", "reviews", "location", "faq"] as const).map((k) => (
            <a key={k} href={`/${locale}/#${k}`} className="hover:text-white hover:underline">
              {dict.nav[k]}
            </a>
          ))}
        </nav>
        <div className="grid content-start gap-2 text-sm">
          <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">
            Instagram
          </a>
          <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">
            Facebook
          </a>
          <span>{dict.footer.privacy}</span>
        </div>
      </div>
      <div className="container-x mt-10 border-t border-white/15 pt-6 text-xs text-white/70">
        {site.demo && <p className="mb-2 text-sunset">{dict.footer.demo}</p>}
        <p>
          © {year} {site.name.en}. {dict.footer.rights}.
        </p>
      </div>
    </footer>
  );
}
