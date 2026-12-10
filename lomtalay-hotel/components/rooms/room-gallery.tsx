"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { useDialog } from "@/hooks/use-dialog";
import { Photo } from "@/components/ui/photo";
import { IconChevron, IconClose } from "@/components/ui/icons";

const EASE = [0.22, 1, 0.36, 1] as const;
/** Thumbnails shown on the page; the rest are reached in the viewer ("+N" on the last tile). */
const MAX_TILES = 4;

/**
 * Room page photo gallery: a mosaic of the room's other photos (the first one is the page's hero), and a
 * full-screen viewer that opens on the tapped photo. Viewer: ←/→ keys, swipe, Esc, Back button, focus trap
 * and focus return (all via useDialog); reduced motion gets a plain cross-fade (MotionConfig drops the slide).
 */
export function RoomGallery({ images, name, locale }: { images: string[]; name: string; locale: Locale }) {
  const dict = getDictionary(locale).rooms.gallery;
  const [index, setIndex] = useState<number | null>(null);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const total = images.length;
  const tiles = images.slice(1, 1 + MAX_TILES);
  const hidden = total - 1 - tiles.length;
  if (total < 2) return null;

  function open(i: number, el: HTMLElement) {
    setOpener(el);
    setIndex(i);
  }

  return (
    <section aria-labelledby="gallery-title" className="mt-12">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="gallery-title" className="font-sans text-sm font-semibold text-ink-soft">
          {dict.title}
        </h2>
        <button type="button" onClick={(e) => open(0, e.currentTarget)} className="min-h-11 text-sm font-medium text-tide">
          <span className="link-draw">{dict.openAll(total)}</span>
        </button>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-2.5">
        {tiles.map((src, t) => {
          const i = t + 1;
          const last = t === tiles.length - 1 && hidden > 0;
          return (
            <li key={src} className={t === 0 ? "col-span-2" : ""}>
              <button
                type="button"
                onClick={(e) => open(i, e.currentTarget)}
                aria-label={dict.open(i + 1, total)}
                className="group relative block w-full overflow-hidden rounded-panel outline-offset-4"
              >
                <Photo
                  src={src}
                  sizes={t === 0 ? "(min-width: 768px) 40rem, 100vw" : "(min-width: 768px) 20rem, 50vw"}
                  className={`${t === 0 ? "aspect-[16/9]" : "aspect-[4/3]"} w-full object-cover transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.04]`}
                />
                {last && (
                  <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-deep/55 font-display text-3xl font-light text-paper">
                    +{hidden}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <AnimatePresence>
        {index !== null && (
          <Viewer images={images} name={name} locale={locale} index={index} setIndex={setIndex} opener={opener} onClose={() => setIndex(null)} />
        )}
      </AnimatePresence>
    </section>
  );
}

function Viewer({
  images,
  name,
  locale,
  index,
  setIndex,
  opener,
  onClose,
}: {
  images: string[];
  name: string;
  locale: Locale;
  index: number;
  setIndex: (i: number) => void;
  opener: HTMLElement | null;
  onClose: () => void;
}) {
  const dict = getDictionary(locale).rooms.gallery;
  const pathname = usePathname();
  // its own history entry on the same page, so the phone's Back button closes the viewer
  const ref = useDialog(true, onClose, { historyUrl: `${pathname}#photos`, returnFocus: opener });
  const total = images.length;
  const [dir, setDir] = useState(1);
  const go = (step: number) => {
    setDir(step);
    setIndex((index + step + total) % total);
  };
  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goRef.current(1);
      else if (e.key === "ArrowLeft") goRef.current(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // swipe: a mostly-horizontal drag of 50px or more turns the page
  const start = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1);
  };

  const label = dict.position(index + 1, total);
  return (
    <div className="fixed inset-0 z-50">
      <motion.div aria-hidden="true" className="absolute inset-0 bg-deep" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={`${dict.title}: ${name}`}
        className="on-dark absolute inset-0 flex flex-col text-paper"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        data-lenis-prevent
      >
        <div className="flex items-center justify-between gap-4 p-4 sm:p-6">
          <p aria-live="polite" className="text-sm tabular-nums text-paper/80">
            {label}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.close}
            data-autofocus
            className="grid size-11 place-items-center rounded-full bg-paper/10 transition-transform duration-300 hover:rotate-90 active:scale-90"
          >
            <IconClose />
          </button>
        </div>

        <div className="relative min-h-0 flex-1 touch-pan-y select-none" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (start.current = null)}>
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.div
              key={images[index]}
              custom={dir}
              className="absolute inset-0 flex items-center justify-center px-4 py-2 sm:px-20"
              variants={{
                enter: (d: number) => ({ opacity: 0, x: d * 48 }),
                center: { opacity: 1, x: 0 },
                exit: (d: number) => ({ opacity: 0, x: d * -48 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.45, ease: EASE }}
            >
              <Photo src={images[index]} alt={`${name} ${label}`} sizes="100vw" loading="eager" className="h-auto max-h-full w-auto max-w-full rounded-panel object-contain" />
            </motion.div>
          </AnimatePresence>

          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={dict.prev}
            className="absolute left-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-paper/10 transition-colors hover:bg-paper/20 sm:grid"
          >
            <IconChevron dir="left" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={dict.next}
            className="absolute right-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-paper/10 transition-colors hover:bg-paper/20 sm:grid"
          >
            <IconChevron dir="right" />
          </button>
        </div>

        {/* phones: big prev/next under the photo (thumb-reachable), dots show position */}
        <div className="flex items-center justify-between gap-4 p-4 sm:justify-center sm:p-6">
          <button type="button" onClick={() => go(-1)} aria-label={dict.prev} className="grid size-12 place-items-center rounded-full bg-paper/10 sm:hidden">
            <IconChevron dir="left" />
          </button>
          <div aria-hidden="true" className="flex gap-1.5">
            {images.map((src, i) => (
              <span key={src} className={`h-1.5 rounded-full transition-all duration-500 ${i === index ? "w-6 bg-paper" : "w-1.5 bg-paper/35"}`} />
            ))}
          </div>
          <button type="button" onClick={() => go(1)} aria-label={dict.next} className="grid size-12 place-items-center rounded-full bg-paper/10 sm:hidden">
            <IconChevron dir="right" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
