"use client";

import { motion, type TargetAndTransition, type Transition } from "motion/react";
import { createContext, useContext, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useDialog } from "@/hooks/use-dialog";
import { useInertOutside } from "@/hooks/use-inert-outside";
import { useMediaQuery } from "@/hooks/use-media-query";
import { DURATION, EASE_OUT_SOFT, SPRING } from "@/lib/motion";
import { IconButton } from "@/components/ui/icon-button";
import { IconClose } from "@/components/ui/icons";

/**
 * The one modal for the whole site (room details, booking sheet, photo viewer, …).
 *
 * Mount it only while open and wrap the caller in <AnimatePresence> — the content must stay on
 * screen during the exit animation, which an `open` prop could not guarantee:
 *   <AnimatePresence>{room && <Dialog key={room.slug} …>…</Dialog>}</AnimatePresence>
 *
 * It portals to <body> and makes the rest of the page `inert`, so keyboard, pointer and screen
 * readers stay inside. Behaviour (focus trap, Esc, Back button, focus return, scroll lock, bfcache)
 * comes from useDialog. Presentation:
 *  - "center"     card in the middle (short content)
 *  - "sheet"      slides up from the bottom; a centred card from md (forms the thumb must reach)
 *  - "adaptive"   sheet on phones, centred card from sm (long content such as a room)
 *  - "fullscreen" covers the screen on deep (photos and media; use tone "dark")
 * Do not nest one Dialog inside another: open the next one and close the current (stacking is safe).
 */
type Presentation = "center" | "sheet" | "adaptive" | "fullscreen";
type Size = "sm" | "md" | "lg";
type Naming = { labelledBy: string; label?: undefined } | { label: string; labelledBy?: undefined };

type DialogProps = Naming & {
  onClose: () => void;
  presentation?: Presentation;
  size?: Size;
  tone?: "light" | "dark";
  /** Push a history entry so the phone's Back button closes the dialog instead of leaving the page. */
  historyUrl?: string;
  /** Where focus goes on close (default: whatever was focused when it opened). */
  returnFocus?: HTMLElement | null;
  /** Click on the dimmed page closes the dialog (turn off for forms that must not be lost). */
  dismissOnBackdrop?: boolean;
  panelClassName?: string;
  children: ReactNode;
};

const SIZE: Record<Size, string> = { sm: "max-w-lg", md: "max-w-2xl", lg: "max-w-5xl" };

const CONTAINER: Record<Presentation, string> = {
  center: "items-center justify-center p-6",
  sheet: "items-end justify-center md:items-center md:p-6",
  adaptive: "items-end justify-center sm:items-center sm:p-6",
  fullscreen: "",
};

const PANEL: Record<Presentation, string> = {
  center: "max-h-[90dvh] overflow-hidden rounded-frame bg-canvas shadow-modal",
  sheet: "max-h-[92dvh] overflow-hidden rounded-t-frame bg-canvas shadow-sheet md:rounded-frame",
  adaptive: "max-h-[94dvh] overflow-hidden rounded-t-frame bg-canvas shadow-modal sm:max-h-[90dvh] sm:rounded-frame",
  fullscreen: "absolute inset-0 text-paper",
};

type Motion = { initial: TargetAndTransition; animate: TargetAndTransition; exit: TargetAndTransition; transition: Transition };
const CARD: Motion = {
  initial: { opacity: 0, scale: 0.97 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.97 },
  transition: { duration: DURATION.base, ease: EASE_OUT_SOFT },
};
const SHEET: Motion = { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" }, transition: SPRING.glide };
const FADE: Motion = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: DURATION.fast } };

const CloseContext = createContext<() => void>(() => {});

export function Dialog({
  onClose,
  presentation = "adaptive",
  size = "md",
  tone = "light",
  historyUrl,
  returnFocus,
  dismissOnBackdrop = true,
  panelClassName = "",
  children,
  ...naming
}: DialogProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useDialog(true, onClose, { historyUrl, returnFocus });
  useInertOutside(true, rootRef);
  const fromSm = useMediaQuery("(min-width: 640px)");
  const fromMd = useMediaQuery("(min-width: 768px)");
  // Match the motion to where CONTAINER puts the panel: a card wherever it sits centred (sheet from
  // md, adaptive from sm), so it fades as it closes instead of sliding by its own height and popping.
  const centred = presentation === "center" || (presentation === "adaptive" && fromSm) || (presentation === "sheet" && fromMd);
  const motionSet = presentation === "fullscreen" ? FADE : centred ? CARD : SHEET;

  if (typeof document === "undefined") return null;
  return createPortal(
    <CloseContext.Provider value={onClose}>
      <div ref={rootRef} className={`fixed inset-0 z-(--z-dialog) flex ${CONTAINER[presentation]}`}>
        <motion.div
          aria-hidden="true"
          className={`absolute inset-0 ${presentation === "fullscreen" ? "bg-deep" : "backdrop-veil"}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: presentation === "fullscreen" ? DURATION.fast : DURATION.base }}
          onClick={dismissOnBackdrop ? onClose : undefined}
        />
        <motion.div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={naming.labelledBy}
          aria-label={naming.label}
          className={`relative flex w-full flex-col ${presentation === "fullscreen" ? "" : SIZE[size]} ${PANEL[presentation]} ${tone === "dark" ? "on-dark" : ""} ${panelClassName}`}
          {...motionSet}
          data-lenis-prevent
        >
          {children}
        </motion.div>
      </div>
    </CloseContext.Provider>,
    document.body,
  );
}

/** Close button wired to the dialog. `floating`: pinned to the top-right corner, over a photo. */
export function DialogClose({ label, tone = "outline", floating = false }: { label: string; tone?: "outline" | "glass-light" | "glass-dark"; floating?: boolean }) {
  const onClose = useContext(CloseContext);
  const button = (
    <IconButton label={label} tone={tone} spin onClick={onClose} data-autofocus>
      <IconClose />
    </IconButton>
  );
  return floating ? <div className="absolute right-4 top-4 z-10">{button}</div> : button;
}

/** Title row: a grab handle on phones (sheet cue), the heading and the close button. */
export function DialogHeader({ title, id, closeLabel }: { title: ReactNode; id: string; closeLabel: string }) {
  return (
    <>
      <span aria-hidden="true" className="mx-auto mb-4 block h-1 w-10 rounded-full bg-rule-strong/40 md:hidden" />
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 id={id} className="text-3xl">
          {title}
        </h2>
        <DialogClose label={closeLabel} />
      </div>
    </>
  );
}

/** The scrolling part of a dialog (keeps the header and floating close button in place). */
export function DialogBody({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${className}`}>{children}</div>;
}
