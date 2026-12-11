import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { lineUrl } from "@/lib/booking";
import { SectionHeading } from "@/components/ui/section-heading";
import { IconChat, IconClock, IconGift, IconShield } from "@/components/ui/icons";
import { buttonClass } from "@/components/ui/button-class";
const icons = [IconClock, IconGift, IconShield, IconChat];

/**
 * "Why book direct" — value-adds instead of public price undercutting
 * (OTA rate-parity clauses usually forbid a lower public price on the hotel site).
 * One calm row divided by hairlines, then the LINE member offer. The member code is a
 * closed-user-group rate shared via LINE.
 */
export function Perks({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).perks;
  const memberText = locale === "th" ? "ขอรับโค้ดสมาชิกสำหรับจองตรงค่ะ" : "Hi! I'd like the member code for direct booking.";
  return (
    <section aria-labelledby="perks-title" className="border-b border-rule py-14 md:py-20">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading id="perks-title" title={dict.title} size="sm" className="!mb-0 max-w-xl" />
          {site.contact.lineOa && (
            <div className="flex max-w-md flex-col items-start gap-3 sm:flex-row sm:items-center">
              <p className="text-sm text-ink-soft">
                <strong className="block font-semibold text-ink">{dict.memberTitle}</strong>
                {dict.memberBody}
              </p>
              <a href={lineUrl(site.contact.lineOa, memberText)} target="_blank" rel="noopener noreferrer" className={`${buttonClass({ variant: "quiet" })} shrink-0`} data-track="line|perks-member">
                <span aria-hidden="true" className="size-2.5 rounded-full bg-line" />
                {dict.memberCta}
              </a>
            </div>
          )}
        </div>

        <ul className="mt-12 grid gap-y-8 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-rule">
          {dict.items.map((item, i) => {
            const Icon = icons[i % icons.length];
            return (
              <li key={item.title} className="group flex gap-4 lg:flex-col lg:px-8 lg:first:pl-0">
                <span className="grid size-12 shrink-0 place-items-center rounded-full text-tide ring-1 ring-rule-strong/40 transition-[translate,scale,rotate,background-color,color] duration-500 ease-out-soft group-hover:-translate-y-1 group-hover:bg-tide group-hover:text-paper">
                  <Icon size={22} />
                </span>
                <span>
                  <strong className="block font-display text-xl font-normal">{item.title}</strong>
                  <span className="mt-1 block text-meta text-ink-soft">{item.body}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
