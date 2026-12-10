import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { SectionHeading } from "@/components/ui/section-heading";

/**
 * Native <details> accordion: accessible and works without JavaScript. Opening one closes the others
 * (`name` groups them), the answer glides open (::details-content + interpolate-size) and the + turns into −.
 * Also emitted as FAQPage schema.
 */
export function Faq({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).faq;
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: dict.items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } })),
  };
  const times = locale === "th" ? `เช็คอิน ${site.checkIn} น. และเช็คเอาท์ ${site.checkOut} น.` : `Check-in from ${site.checkIn}, check-out by ${site.checkOut}.`;
  return (
    <section id="faq" aria-labelledby="faq-title" className="section-y">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
        <SectionHeading id="faq-title" title={dict.title} lede={times} className="lg:col-span-5" />
        <div className="border-t border-rule lg:col-span-7">
          {dict.items.map((it) => (
            <details key={it.q} name="faq" className="accordion group border-b border-rule">
              <summary className="flex min-h-20 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[1.15rem] font-medium [&::-webkit-details-marker]:hidden">
                <span className="transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-1">{it.q}</span>
                <span aria-hidden="true" className="relative grid size-10 shrink-0 place-items-center rounded-full ring-1 ring-rule-strong/40 transition-colors duration-300 group-hover:bg-ink group-hover:text-paper group-open:bg-ink group-open:text-paper">
                  <span className="absolute h-[1.5px] w-3.5 rounded bg-current" />
                  <span className="absolute h-3.5 w-[1.5px] rounded bg-current transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-open:rotate-90 group-open:scale-y-0" />
                </span>
              </summary>
              <p className="max-w-2xl pb-7 pr-14 text-ink-soft">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </section>
  );
}
