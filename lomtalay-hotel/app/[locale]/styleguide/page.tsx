import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/config/site";
import { isLocale } from "@/lib/i18n";
import { Header } from "@/components/sections/header";
import { FormShowcase } from "@/components/styleguide/form-showcase";
import { FORM_SHOWCASE_COPY } from "@/components/styleguide/copy";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: `${FORM_SHOWCASE_COPY[locale].title} · ${site.name[locale]}`, robots: { index: false, follow: false } };
}

/**
 * Design-system sample page — demo builds only (a real hotel's build returns 404 here), never
 * indexed and not in the sitemap. It exercises the form components for buyers and for e2e tests.
 */
export default async function StyleguidePage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!isLocale(locale) || !site.demo) notFound();
  const t = FORM_SHOWCASE_COPY[locale];
  const other = locale === "th" ? "en" : "th";
  return (
    <>
      <Header locale={locale} altHref={`/${other}/styleguide/`} overlay={false} />
      <main id="main" className="container-x pb-24 pt-28 md:pt-32">
        <h1 className="text-h2">{t.title}</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">{t.lede}</p>
        <div className="mt-10">
          <FormShowcase locale={locale} />
        </div>
      </main>
    </>
  );
}
