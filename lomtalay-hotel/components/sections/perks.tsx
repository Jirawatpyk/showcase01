import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { lineUrl } from "@/lib/booking";
import { InView } from "@/components/motion-primitives/in-view";
import { IconChat, IconCheck, IconClock, IconGift, IconShield } from "@/components/ui/icons";

const icons = [IconClock, IconGift, IconShield, IconChat];

/**
 * "Why book direct" — value-adds instead of public price undercutting
 * (OTA rate-parity clauses usually forbid a lower public price on the hotel site).
 * The member code is a closed-user-group rate shared via LINE.
 */
export function Perks({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).perks;
  const memberText = locale === "th" ? "ขอรับโค้ดสมาชิกสำหรับจองตรงค่ะ" : "Hi! I'd like the member code for direct booking.";
  return (
    <section aria-labelledby="perks-title" className="border-b border-line bg-sand-2/60 py-12 md:py-16">
      <div className="container-x grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <p className="eyebrow">{dict.eyebrow}</p>
          <h2 id="perks-title" className="mt-2 text-[clamp(1.75rem,3.5vw,2.5rem)]">
            {dict.title}
          </h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2">
            {dict.items.map((item, i) => {
              const Icon = icons[i % icons.length];
              return (
                <InView as="li" key={item.title} delay={i * 0.06} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sea text-white">
                    <Icon />
                  </span>
                  <span>
                    <strong className="block font-semibold">{item.title}</strong>
                    <span className="text-[0.95rem] text-ink-70">{item.body}</span>
                  </span>
                </InView>
              );
            })}
          </ul>
        </div>

        {site.contact.lineOa && (
          <InView className="rounded-3xl bg-ink p-7 text-white md:p-9">
            <p className="font-display text-2xl">{dict.memberTitle}</p>
            <p className="mt-3 text-white/85">{dict.memberBody}</p>
            <a
              href={lineUrl(site.contact.lineOa, memberText)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#06c755] px-5 font-semibold text-ink hover:brightness-95"
              data-track="line|perks-member"
            >
              <IconCheck />
              {dict.memberCta}
            </a>
          </InView>
        )}
      </div>
    </section>
  );
}
