import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { bookingMessage, lineUrl, whatsappUrl } from "@/lib/booking";
import { SectionHeading } from "@/components/ui/section-heading";
import { IconChat, IconCheck, IconMail, IconPhone } from "@/components/ui/icons";

/** Contact channels, ordered by what each audience actually uses (TH → LINE first, EN → WhatsApp first). */
export function Contact({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).contact;
  const text = bookingMessage({}, locale);
  const line = site.contact.lineOa && {
    key: "line",
    href: lineUrl(site.contact.lineOa, text),
    label: dict.line,
    sub: site.contact.lineOa,
    icon: IconChat,
    className: "bg-[#06c755] text-ink",
  };
  const wa = site.contact.whatsapp && {
    key: "whatsapp",
    href: whatsappUrl(site.contact.whatsapp, text),
    label: dict.whatsapp,
    sub: `+${site.contact.whatsapp}`,
    icon: IconChat,
    className: "bg-[#25d366] text-ink",
  };
  const chats = (locale === "th" ? [line, wa] : [wa, line]).filter(Boolean) as Exclude<typeof line, "" | false>[];
  const others = [
    { key: "phone", href: `tel:${site.contact.phone.replace(/\s/g, "")}`, label: dict.phone, sub: site.contact.phone, icon: IconPhone },
    { key: "email", href: `mailto:${site.contact.email}`, label: dict.email, sub: site.contact.email, icon: IconMail },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="section-y bg-sand-2/60">
      <div className="container-x">
        <SectionHeading id="contact-title" eyebrow={dict.eyebrow} title={dict.title}>
          <p className="mt-3 text-ink-70">{dict.body}</p>
        </SectionHeading>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {chats.map((c) => (
            <li key={c.key}>
              <a href={c.href} target="_blank" rel="noopener noreferrer" data-track={`${c.key}|contact`} className={`flex h-full min-h-24 flex-col justify-between gap-3 rounded-3xl p-5 font-semibold hover:brightness-95 ${c.className}`}>
                <c.icon size={24} />
                <span>
                  {c.label}
                  <span className="mt-0.5 flex items-center gap-1 text-sm font-normal">
                    {c.sub}
                    {c.key === "line" && site.contact.lineVerified && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-white/60 px-2 text-xs">
                        <IconCheck size={12} />
                        {dict.verified}
                      </span>
                    )}
                  </span>
                </span>
              </a>
            </li>
          ))}
          {others.map((c) => (
            <li key={c.key}>
              <a href={c.href} data-track={`${c.key}|contact`} className="flex h-full min-h-24 flex-col justify-between gap-3 rounded-3xl bg-white p-5 font-semibold ring-1 ring-line hover:ring-ink-55">
                <c.icon size={24} className="text-sea" />
                <span>
                  {c.label}
                  <span className="mt-0.5 block break-all text-sm font-normal text-ink-70">{c.sub}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
