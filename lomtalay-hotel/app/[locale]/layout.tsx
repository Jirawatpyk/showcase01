import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { locales, site } from "@/config/site";
import { fontVariables } from "@/lib/fonts";
import { getDictionary, isLocale } from "@/lib/i18n";
import { Providers } from "@/components/providers";
import { CursorLabel } from "@/components/motion-primitives/cursor-label";
import { ViewTransitionGuard } from "@/components/motion-primitives/view-transition-guard";

// Only "th" and "en" exist; anything else (e.g. /favicon.ico) is a 404 instead of a render error.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    metadataBase: new URL(site.url),
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: {
      canonical: `/${locale}/`,
      languages: { th: "/th/", en: "/en/", "x-default": "/th/" },
    },
    openGraph: {
      title: dict.meta.title,
      description: dict.meta.description,
      images: ["/images/hero.webp"],
      locale: locale === "th" ? "th_TH" : "en_US",
      type: "website",
    },
    robots: site.demo ? { index: false, follow: false } : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: "#082a2b", // = --color-deep (metadata cannot read CSS variables)
  viewportFit: "cover",
};

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html lang={locale} className={fontVariables}>
      <head>
        <ViewTransitionGuard />
      </head>
      <body className="min-h-dvh bg-canvas text-ink antialiased">
        <Providers locale={locale}>{children}</Providers>
        <CursorLabel />
      </body>
    </html>
  );
}
