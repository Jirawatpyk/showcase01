"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Locale } from "@/config/site";
import { formatPrice, getDictionary } from "@/lib/i18n";
import { rooms } from "@/content/catalog";
import type { Room } from "@/content/types";
import { track } from "@/lib/analytics";
import { openBooking } from "@/lib/booking-events";
import { useDialog } from "@/hooks/use-dialog";
import { SectionHeading } from "@/components/ui/section-heading";
import { InView } from "@/components/motion-primitives/in-view";
import { IconArrow, IconCheck, IconClose } from "@/components/ui/icons";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Room cards are real links to /[locale]/rooms/[slug] (shareable, SEO, works without JS).
 * With JS, a click morphs the card into a detail dialog (shared-layout animation) instead.
 */
export function Rooms({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).rooms;
  const [active, setActive] = useState<Room | null>(null);
  const [opener, setOpener] = useState<HTMLElement | null>(null);

  return (
    <section id="rooms" aria-labelledby="rooms-title" className="section-y">
      <div className="container-x">
        <SectionHeading id="rooms-title" eyebrow={dict.eyebrow} title={dict.title}>
          <p className="mt-3 text-sm text-ink-70">{dict.seasonNote}</p>
        </SectionHeading>

        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {rooms.map((room, i) => (
            <InView as="li" key={room.slug} delay={i * 0.06}>
              <motion.a
                layoutId={`room-${room.slug}`}
                href={`/${locale}/rooms/${room.slug}/`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let "open in new tab" work
                  e.preventDefault();
                  setOpener(e.currentTarget);
                  setActive(room);
                  track({ name: "room_view", room: room.slug });
                }}
                className="group block overflow-hidden rounded-3xl bg-white ring-1 ring-line"
                style={{ borderRadius: 24 }}
              >
                <motion.div layoutId={`room-img-${room.slug}`} className="relative aspect-[4/3] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={room.images[0]} alt="" loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                </motion.div>
                <div className="p-5">
                  <motion.h3 layoutId={`room-title-${room.slug}`} className="text-2xl">
                    {room.name[locale]}
                  </motion.h3>
                  <p className="mt-1 text-[0.95rem] text-ink-70">{room.tagline[locale]}</p>
                  <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-4 text-sm">
                    <div>
                      <dt className="text-ink-70">{dict.size}</dt>
                      <dd className="font-semibold">{room.sizeSqm} m²</dd>
                    </div>
                    <div>
                      <dt className="text-ink-70">{dict.guests}</dt>
                      <dd className="font-semibold">{room.maxGuests}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-70">{dict.view}</dt>
                      <dd className="font-semibold">{room.view[locale]}</dd>
                    </div>
                  </dl>
                  <p className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span>
                      <span className="text-sm text-ink-70">{dict.from} </span>
                      <strong className="text-xl tabular-nums">{formatPrice(room.priceFrom, locale)}</strong>
                      <span className="text-sm text-ink-70">{dict.perNight}</span>
                    </span>
                    <span className="nowrap inline-flex items-center gap-1 text-sm font-semibold text-sea">
                      {dict.details}
                      <IconArrow size={16} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </p>
                </div>
              </motion.a>
            </InView>
          ))}
        </ul>
      </div>

      <AnimatePresence>{active && <RoomDialog key={active.slug} room={active} locale={locale} opener={opener} onClose={() => setActive(null)} />}</AnimatePresence>
    </section>
  );
}

function RoomDialog({ room, locale, opener, onClose }: { room: Room; locale: Locale; opener: HTMLElement | null; onClose: () => void }) {
  const dict = getDictionary(locale).rooms;
  const ref = useDialog(true, onClose, { historyUrl: `/${locale}/rooms/${room.slug}/`, returnFocus: opener });
  const titleId = `room-dialog-${room.slug}`;

  return (
    <div className="fixed inset-0 z-50 grid place-items-end sm:place-items-center sm:p-6">
      <motion.div aria-hidden="true" className="absolute inset-0 bg-ink/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        layoutId={`room-${room.slug}`}
        transition={{ duration: 0.55, ease: EASE }}
        className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden bg-white shadow-2xl sm:max-h-[88dvh]"
        style={{ borderRadius: 24 }}
        data-lenis-prevent
      >
        <button type="button" onClick={onClose} aria-label={dict.close} className="absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-white/90 text-ink shadow" data-autofocus>
          <IconClose />
        </button>
        <div className="overflow-y-auto overscroll-contain">
          <motion.div layoutId={`room-img-${room.slug}`} className="relative aspect-[16/9] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={room.images[0]} alt={room.name[locale]} className="size-full object-cover" />
          </motion.div>
          <motion.div className="grid gap-8 p-6 md:grid-cols-[1.5fr_1fr] md:p-9" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.4 } }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
            <div>
              <motion.h3 id={titleId} layoutId={`room-title-${room.slug}`} className="text-3xl md:text-4xl">
                {room.name[locale]}
              </motion.h3>
              <p className="mt-3 text-ink-70">{room.description[locale]}</p>
              <h4 className="mt-6 font-sans text-sm font-semibold">{dict.amenities}</h4>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-[0.95rem]">
                {room.amenities[locale].map((a) => (
                  <li key={a} className="flex items-center gap-2">
                    <IconCheck size={16} className="shrink-0 text-sea" />
                    {a}
                  </li>
                ))}
              </ul>
              {room.images[1] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={room.images[1]} alt="" loading="lazy" className="mt-6 aspect-[16/9] w-full rounded-2xl object-cover" />
              )}
            </div>
            <aside className="h-fit rounded-2xl bg-sand p-5 md:sticky md:top-4">
              <dl className="grid gap-3 text-sm">
                {[
                  [dict.size, `${room.sizeSqm} m²`],
                  [dict.guests, String(room.maxGuests)],
                  [dict.bed, room.bed[locale]],
                  [dict.view, room.view[locale]],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-line pb-2">
                    <dt className="text-ink-70">{k}</dt>
                    <dd className="text-right font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4">
                <span className="text-sm text-ink-70">{dict.from} </span>
                <strong className="text-2xl tabular-nums">{formatPrice(room.priceFrom, locale)}</strong>
                <span className="text-sm text-ink-70">{dict.perNight}</span>
              </p>
              <p className="mt-1 text-xs text-ink-70">{dict.seasonNote}</p>
              <button
                type="button"
                className="btn-cta mt-4 w-full"
                onClick={() => {
                  onClose();
                  // This button disappears with the dialog, so the sheet hands focus back to the room card.
                  window.setTimeout(() => openBooking({ source: `room:${room.slug}`, returnFocus: opener }), 350);
                }}
              >
                {dict.bookRoom}
              </button>
            </aside>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
