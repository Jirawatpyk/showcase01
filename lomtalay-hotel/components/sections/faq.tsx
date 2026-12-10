import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { SectionHeading } from "@/components/ui/section-heading";
import { IconPlus } from "@/components/ui/icons";

/** Native <details> accordion: accessible and works without JavaScript. Also emitted as FAQPage schema. */
export function Faq({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).faq;
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: dict.items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } })),
  };
  return (
    <section id="faq" aria-labelledby="faq-title" className="section-y">
      <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.5fr]">
        <SectionHeading id="faq-title" eyebrow={dict.eyebrow} title={dict.title}>
          <p className="mt-3 text-ink-70">
            {locale === "th" ? "เช็คอิน" : "Check-in"} {site.checkIn} · {locale === "th" ? "เช็คเอาท์" : "Check-out"} {site.checkOut}
          </p>
        </SectionHeading>
        <div className="divide-y divide-line border-y border-line">
          {dict.items.map((it) => (
            <details key={it.q} className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {it.q}
                <IconPlus className="shrink-0 transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="pb-5 pr-10 text-ink-70">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </section>
  );
}
