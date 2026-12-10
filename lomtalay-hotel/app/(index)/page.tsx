import type { Metadata } from "next";
import { site } from "@/config/site";
import { LanguageRedirect } from "./language-redirect";

export const metadata: Metadata = {
  title: `${site.name.en} · ${site.name.th}`,
  alternates: { languages: { th: "/th/", en: "/en/", "x-default": "/th/" } },
  robots: site.demo ? { index: false, follow: false } : undefined,
};

/** Static hosting can't redirect on the server, so "/" is a tiny language picker that auto-forwards with JS. */
export default function IndexPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <LanguageRedirect />
      <div>
        <p className="font-display text-3xl">{site.name.th}</p>
        <p className="mt-1 text-ink-70">{site.name.en}</p>
        <nav className="mt-8 flex justify-center gap-3" aria-label="Language / ภาษา">
          <a className="btn-cta" href="th/" lang="th">
            ภาษาไทย
          </a>
          <a className="btn-ghost" href="en/" lang="en">
            English
          </a>
        </nav>
      </div>
    </main>
  );
}
