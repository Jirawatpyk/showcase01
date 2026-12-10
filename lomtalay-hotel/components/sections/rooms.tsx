"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import type { Locale } from "@/config/site";
import { formatPrice, getDictionary } from "@/lib/i18n";
import { rooms } from "@/content/catalog";
import type { Room } from "@/content/types";
import { track } from "@/lib/analytics";
import { openBooking } from "@/lib/booking-events";
import { useDialog } from "@/hooks/use-dialog";
import { useMediaQuery, usePrefersReducedMotion } from "@/hooks/use-media-query";
import { SectionHeading } from "@/components/ui/section-heading";
import { IconCheck, IconClose } from "@/components/ui/icons";

const EASE = [0.22, 1, 0.36, 1] as const;
const WIDE = "(min-width: 1024px)";

/**
 * A brochure-style room index rather than a grid of identical cards:
 * desktop — one large photo on the left, the list of rooms on the right; pointing at (or focusing)
 * a room reveals its photo. Every row is a real link to /[locale]/rooms/[slug]; with JS a click opens
 * the detail dialog instead, its photo growing out of the preview (shared layout).
 */
export function Rooms({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).rooms;
  const wide = useMediaQuery(WIDE);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<Room | null>(null);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  // where the preview photo sat (its parallax offset) when the dialog opened, so the dialog photo can
  // start from the same crop and settle to centre during the shared-layout morph instead of jumping
  const [photoFrom, setPhotoFrom] = useState("0%");
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const previewY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-4%", "4%"]);

  function openRoom(room: Room, el: HTMLElement) {
    setOpener(el);
    setPhotoFrom(wide ? previewY.get() : "0%");
    setOpen(room);
    track({ name: "room_view", room: room.slug });
  }

  return (
    <section ref={sectionRef} id="rooms" aria-labelledby="rooms-title" className="section-y">
      <div className="container-x">
        <SectionHeading id="rooms-title" title={dict.title} lede={dict.lede} />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Preview frame (desktop) */}
          <div className="relative hidden lg:col-span-7 lg:block">
            <button
              type="button"
              data-cursor={dict.viewRoom}
              onClick={(e) => openRoom(rooms[active], e.currentTarget)}
              aria-label={`${dict.details}: ${rooms[active].name[locale]}`}
              className="group sticky top-28 block h-[min(calc(100svh-9rem),760px)] min-h-[480px] w-full overflow-hidden rounded-frame bg-canvas-2"
            >
              {rooms.map((room, i) => (
                <motion.div
                  key={room.slug}
                  layoutId={wide ? `room-img-${room.slug}` : undefined}
                  className="absolute inset-0"
                  initial={false}
                  animate={{ clipPath: i === active ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)", zIndex: i === active ? 2 : 1 }}
                  transition={{ duration: 0.9, ease: EASE }}
                >
                  {/* image-in-frame parallax: the photo drifts inside the sticky frame as the section scrolls */}
                  <motion.div className="absolute -inset-y-[5%] inset-x-0" style={{ y: previewY }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={room.images[0]}
                      alt=""
                      loading={i === 0 ? "eager" : "lazy"}
                      decoding="async"
                      className="size-full object-cover transition-transform duration-[1.6s] ease-out-soft group-hover:scale-[1.04]"
                    />
                  </motion.div>
                </motion.div>
              ))}
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-6 bg-gradient-to-t from-deep/75 to-transparent p-8 pt-24 text-left text-paper">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={rooms[active].slug}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="max-w-sm font-display text-2xl font-light"
                  >
                    {rooms[active].tagline[locale]}
                  </motion.p>
                </AnimatePresence>
                {/* always-visible cue that the photo opens the room (the cursor label only helps mouse users) */}
                <span className="shrink-0 rounded-full bg-paper/90 px-4 py-2 text-sm font-medium text-ink shadow-lg backdrop-blur transition-transform duration-500 ease-out-soft group-hover:-translate-y-1">
                  {dict.details}
                </span>
              </div>
            </button>
          </div>

          {/* Room list */}
          <ul className="lg:col-span-5 lg:pt-4">
            {rooms.map((room, i) => {
              const isActive = i === active;
              return (
                <li key={room.slug} className="border-t border-rule last:border-b">
                  <a
                    href={`/${locale}/rooms/${room.slug}/`}
                    onPointerEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let "open in new tab" work
                      e.preventDefault();
                      setActive(i);
                      openRoom(room, e.currentTarget);
                    }}
                    className="group relative block py-7 outline-offset-[-2px] lg:py-8"
                  >
                    {/* active marker: a solid tide line that grows down the left edge (pearl is too faint on the light canvas) */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-5 top-7 hidden w-[3px] bg-tide origin-top rounded-full transition-transform duration-700 ease-out-soft lg:block ${isActive ? "scale-y-100" : "scale-y-0"}`}
                      style={{ height: "calc(100% - 3.5rem)" }}
                    />
                    {/* photo per row on phones/tablets */}
                    <span className="mb-5 block overflow-hidden rounded-panel lg:hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={room.images[0]} alt="" loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-active:scale-[1.03]" />
                    </span>
                    <span className="flex items-baseline justify-between gap-6">
                      <span
                        className={`font-display text-[clamp(1.7rem,2.6vw,2.3rem)] font-light leading-tight transition-[color,transform] duration-500 ease-out-soft ${
                          isActive ? "text-ink lg:translate-x-3" : "text-ink lg:text-ink-soft"
                        }`}
                      >
                        {room.name[locale]}
                      </span>
                      <span className="nowrap text-right">
                        <span className="block text-xs text-ink-soft">{dict.from}</span>
                        <span className={`font-semibold tabular-nums transition-colors duration-500 ${isActive ? "lg:text-tide" : ""}`}>{formatPrice(room.priceFrom, locale)}</span>
                        <span className="text-xs text-ink-soft">{dict.perNight}</span>
                      </span>
                    </span>
                    <span className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-soft">
                      <span>
                        {dict.size} <strong className="font-semibold text-ink">{room.sizeSqm} m²</strong>
                      </span>
                      <span>
                        {dict.guests} <strong className="font-semibold text-ink">{room.maxGuests}</strong>
                      </span>
                      <span>
                        {dict.view} <strong className="font-semibold text-ink">{room.view[locale]}</strong>
                      </span>
                    </span>
                    <span className="mt-4 inline-block text-sm font-medium text-tide">
                      <span className="link-draw group-hover:bg-[length:100%_1px] group-hover:bg-left-bottom">{dict.details}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="mt-8 max-w-3xl text-sm text-ink-soft">{dict.seasonNote}</p>
      </div>

      <AnimatePresence>
        {open && <RoomDialog key={open.slug} room={open} locale={locale} wide={wide} opener={opener} photoFrom={photoFrom} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </section>
  );
}

function RoomDialog({
  room,
  locale,
  wide,
  opener,
  photoFrom,
  onClose,
}: {
  room: Room;
  locale: Locale;
  wide: boolean;
  opener: HTMLElement | null;
  /** The preview photo's parallax offset at open time (same 110%-tall wrapper, so % units match). */
  photoFrom: string;
  onClose: () => void;
}) {
  const dict = getDictionary(locale).rooms;
  const ref = useDialog(true, onClose, { historyUrl: `/${locale}/rooms/${room.slug}/`, returnFocus: opener });
  const titleId = `room-dialog-${room.slug}`;

  return (
    <div className="fixed inset-0 z-50 grid place-items-end sm:place-items-center sm:p-6">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-deep/65 backdrop-blur-[6px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45 }}
        onClick={onClose}
      />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={wide ? { opacity: 0, scale: 0.97 } : { y: "100%" }}
        animate={wide ? { opacity: 1, scale: 1 } : { y: 0 }}
        exit={wide ? { opacity: 0, scale: 0.97 } : { y: "100%" }}
        transition={wide ? { duration: 0.5, ease: EASE } : { type: "spring", stiffness: 240, damping: 30 }}
        className="relative flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-frame bg-canvas shadow-[0_40px_120px_-40px_rgb(8_42_43/0.8)] sm:max-h-[90dvh] sm:rounded-frame"
        data-lenis-prevent
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={dict.close}
          className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-paper/90 text-ink shadow-lg backdrop-blur transition-transform duration-300 hover:rotate-90 active:scale-90"
          data-autofocus
        >
          <IconClose />
        </button>
        <div className="overflow-y-auto overscroll-contain">
          {/* view-transition-name: same name as the room page's hero photo, so "open the full room page"
              carries this photo across the page change (Chromium/Safari; others just navigate) */}
          <motion.div
            layoutId={wide ? `room-img-${room.slug}` : undefined}
            transition={{ duration: 0.7, ease: EASE }}
            className="relative aspect-[16/9] overflow-hidden"
            style={{ viewTransitionName: "room-photo" }}
          >
            {/* same oversized wrapper as the preview: starts at the preview's offset, settles to centre with the morph */}
            <motion.div className="absolute -inset-y-[5%] inset-x-0" initial={{ y: photoFrom }} animate={{ y: "0%" }} transition={{ duration: 0.7, ease: EASE }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={room.images[0]} alt={room.name[locale]} className="size-full object-cover" />
            </motion.div>
          </motion.div>
          <motion.div
            className="grid gap-10 p-6 md:grid-cols-[1.5fr_1fr] md:p-10"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.25, duration: 0.5, ease: EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            <div>
              <h3 id={titleId} className="text-[clamp(2rem,4vw,3rem)]">
                {room.name[locale]}
              </h3>
              <p className="mt-2 text-lg text-ink-soft">{room.tagline[locale]}</p>
              <p className="mt-5">{room.description[locale]}</p>
              <h4 className="mt-8 text-sm font-semibold text-ink-soft">{dict.amenities}</h4>
              <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2.5">
                {room.amenities[locale].map((a, i) => (
                  <motion.li
                    key={a}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0, transition: { delay: 0.35 + i * 0.04, duration: 0.4 } }}
                    className="flex items-center gap-2"
                  >
                    <IconCheck size={16} className="shrink-0 text-tide" />
                    {a}
                  </motion.li>
                ))}
              </ul>
              {room.images[1] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={room.images[1]} alt="" loading="lazy" className="mt-8 aspect-[16/9] w-full rounded-panel object-cover" />
              )}
            </div>
            <aside className="h-fit rounded-panel bg-paper p-6 ring-1 ring-rule md:sticky md:top-4">
              <dl className="grid gap-3 text-sm">
                {[
                  [dict.size, `${room.sizeSqm} m²`],
                  [dict.guests, String(room.maxGuests)],
                  [dict.bed, room.bed[locale]],
                  [dict.view, room.view[locale]],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-rule pb-2.5">
                    <dt className="text-ink-soft">{k}</dt>
                    <dd className="text-right font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5">
                <span className="text-sm text-ink-soft">{dict.from} </span>
                <strong className="font-display text-4xl font-light tabular-nums">{formatPrice(room.priceFrom, locale)}</strong>
                <span className="text-sm text-ink-soft">{dict.perNight}</span>
              </p>
              <p className="mt-2 text-xs text-ink-soft">{dict.seasonNote}</p>
              <button
                type="button"
                className="btn-primary mt-5 w-full"
                onClick={() => {
                  onClose();
                  // This button disappears with the dialog, so the sheet hands focus back to the room row.
                  window.setTimeout(() => openBooking({ source: `room:${room.slug}`, returnFocus: opener }), 350);
                }}
              >
                {dict.bookRoom}
              </button>
              <a href={`/${locale}/rooms/${room.slug}/`} className="mt-3 flex min-h-11 items-center justify-center text-sm font-medium text-tide">
                <span className="link-draw">{dict.fullPage}</span>
              </a>
            </aside>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
