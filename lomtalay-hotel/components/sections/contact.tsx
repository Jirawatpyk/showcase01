import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { bookingMessage, lineUrl, whatsappUrl } from "@/lib/booking";
import { SectionHeading } from "@/components/ui/section-heading";
import { CopyButton } from "@/components/ui/copy-button";
import { IconChat, IconCheck, IconMail, IconPhone } from "@/components/ui/icons";
import { Badge } from "@/components/ui/badge";

interface Channel {
  key: "line" | "whatsapp" | "phone" | "email";
  href: string;
  label: string;
  value: string;
  external: boolean;
  icon: (p: { size?: number }) => React.ReactNode;
  /** brand dot so people recognise LINE / WhatsApp at a glance */
  dot?: string;
}

/**
 * Contact channels as calm rows, ordered by what each audience actually uses (TH → LINE first, EN → WhatsApp first).
 * Each row opens the channel and has its own Copy button (phone numbers and LINE ids are often typed elsewhere).
 */
export function Contact({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).contact;
  const text = bookingMessage({}, locale);
  const line: Channel | null = site.contact.lineOa
    ? { key: "line", href: lineUrl(site.contact.lineOa, text), label: dict.line, value: site.contact.lineOa, external: true, icon: IconChat, dot: "var(--color-line)" }
    : null;
  const wa: Channel | null = site.contact.whatsapp
    ? { key: "whatsapp", href: whatsappUrl(site.contact.whatsapp, text), label: dict.whatsapp, value: `+${site.contact.whatsapp}`, external: true, icon: IconChat, dot: "var(--color-whatsapp)" }
    : null;
  const channels: Channel[] = [
    ...((locale === "th" ? [line, wa] : [wa, line]).filter(Boolean) as Channel[]),
    { key: "phone", href: `tel:${site.contact.phone.replace(/\s/g, "")}`, label: dict.phone, value: site.contact.phone, external: false, icon: IconPhone },
    { key: "email", href: `mailto:${site.contact.email}`, label: dict.email, value: site.contact.email, external: false, icon: IconMail },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="section-y bg-canvas-2/70">
      <div className="container-x">
        <SectionHeading id="contact-title" title={dict.title} lede={dict.body} />
        <ul className="grid border-t border-rule md:grid-cols-2 md:gap-x-12">
          {channels.map((c) => (
            <li key={c.key} className="flex items-center justify-between gap-4 border-b border-rule py-5">
              <a
                href={c.href}
                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                data-track={`${c.key}|contact`}
                className="group flex min-w-0 items-center gap-4"
              >
                <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-paper text-tide ring-1 ring-rule transition-[translate,scale,rotate,background-color,color] duration-500 ease-out-soft group-hover:-rotate-6 group-hover:scale-105 group-hover:bg-ink group-hover:text-paper">
                  <c.icon size={22} />
                  {c.dot && <span aria-hidden="true" className="absolute right-0.5 top-0.5 size-3 rounded-full ring-2 ring-canvas" style={{ background: c.dot }} />}
                </span>
                <span className="min-w-0">
                  <span className="link-draw font-medium">{c.label}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
                    <span className="break-all">{c.value}</span>
                    {c.key === "line" && site.contact.lineVerified && (
                      // a trust mark: keeps paper + tide (stronger than the default outline text) on the light band
                      <Badge tone="outline" size="xs" icon={<IconCheck size={12} />} className="bg-paper text-tide [--badge-ring:var(--color-rule)]">
                        {dict.verified}
                      </Badge>
                    )}
                  </span>
                </span>
              </a>
              <CopyButton value={c.value} label={dict.copy} copiedLabel={dict.copied} className="shrink-0 text-ink-soft hover:text-ink" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
