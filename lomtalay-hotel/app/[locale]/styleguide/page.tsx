import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/config/site";
import { isLocale } from "@/lib/i18n";
import { Header } from "@/components/sections/header";
import { FormShowcase } from "@/components/styleguide/form-showcase";
import { BUTTON_SHOWCASE_COPY, FEEDBACK_SHOWCASE_COPY, FORM_SHOWCASE_COPY, SURFACE_SHOWCASE_COPY } from "@/components/styleguide/copy";
import { SurfaceShowcase } from "@/components/styleguide/surface-showcase";
import { ButtonShowcase } from "@/components/styleguide/button-showcase";
import { FeedbackShowcase } from "@/components/styleguide/feedback-showcase";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: `${FORM_SHOWCASE_COPY[locale].title} · ${site.name[locale]}`, robots: { index: false, follow: false } };
}

/**
 * Design-system sample page — demo builds only (a real hotel's build returns 404 here), never
 * indexed and not in the sitemap. It exercises the form, button, surface and feedback components for buyers and e2e tests.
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

        <section aria-labelledby="buttons-title" className="mt-20">
          <h2 id="buttons-title" className="text-h3">
            {BUTTON_SHOWCASE_COPY[locale].title}
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">{BUTTON_SHOWCASE_COPY[locale].lede}</p>
          <div className="mt-8">
            <ButtonShowcase locale={locale} />
          </div>
        </section>

        <section aria-labelledby="surfaces-title" className="mt-20">
          <h2 id="surfaces-title" className="text-h3">
            {SURFACE_SHOWCASE_COPY[locale].title}
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">{SURFACE_SHOWCASE_COPY[locale].lede}</p>
          <div className="mt-8">
            <SurfaceShowcase locale={locale} />
          </div>
        </section>

        <section aria-labelledby="feedback-title" className="mt-20">
          <h2 id="feedback-title" className="text-h3">
            {FEEDBACK_SHOWCASE_COPY[locale].title}
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">{FEEDBACK_SHOWCASE_COPY[locale].lede}</p>
          <div className="mt-8">
            <FeedbackShowcase locale={locale} />
          </div>
        </section>
      </main>
    </>
  );
}
