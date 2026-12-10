import type { Metadata } from "next";
import { site } from "@/config/site";
import { LanguageRedirect } from "./language-redirect";

import { buttonClass } from "@/components/ui/button-class";
export const metadata: Metadata = {
  title: `${site.name.en} | ${site.name.th}`,
  alternates: { languages: { th: "/th/", en: "/en/", "x-default": "/th/" } },
  robots: site.demo ? { index: false, follow: false } : undefined,
};

/** Static hosting can't redirect on the server, so "/" is a tiny language picker that auto-forwards with JS. */
export default function IndexPage() {
  return (
    <main className="on-dark grid min-h-dvh place-items-center bg-deep p-6 text-center text-canvas">
      <LanguageRedirect />
      <div>
        <p className="font-display text-5xl font-light">{site.name.th}</p>
        <p className="mt-2 text-canvas/70">{site.name.en}</p>
        <nav className="mt-10 flex justify-center gap-3" aria-label="Language / ภาษา">
          {/* server page: plain links with the button look, no client JS */}
          <a className={buttonClass({ variant: "pearl" })} href="th/" lang="th">
            ภาษาไทย
          </a>
          <a className={buttonClass({ variant: "quiet" })} href="en/" lang="en">
            English
          </a>
        </nav>
      </div>
    </main>
  );
}
