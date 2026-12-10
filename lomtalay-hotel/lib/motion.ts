/**
 * Motion tokens for JS animation (Motion / WAAPI). The CSS side lives in app/globals.css
 * (`--ease-out-soft`, `--duration-photo`); keep the two in step.
 *
 * One easing for everything that moves on its own; springs (SPRING below) for things the guest
 * "holds" or that follow them. Scroll-linked drift that needs no JS lives in CSS (scroll timelines). Durations come in five steps; pick by distance and importance:
 *  - instant  exits and tiny confirmations (a tick appearing)
 *  - fast     overlays fading, small state changes
 *  - base     most UI transitions: panels, labels, captions
 *  - morph    shared-layout moves where an element travels across the screen
 *  - slow     deliberate reveals (map routes, the room photo clip)
 */
export const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const;
/** Same curve as a CSS string, for WAAPI `element.animate()`. */
export const EASE_OUT_SOFT_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Springs — never write stiffness/damping in a component; pick one of these by what the thing does:
 *  - pop:    something small appears or confirms (nights chip, copied tick, map pin, cursor label) —
 *            a little overshoot, settles fast
 *  - follow: tracks the pointer or the scroll and must keep up (cursor label, magnetic pull, reading
 *            progress, digit roll) — no overshoot, so a rolling digit never flashes its neighbour
 *  - glide:  a surface travels into place (bottom sheet, mobile booking bar, floating CTA)
 *  - drift:  slow depth and counting (hero layers on the mouse, review score count-up)
 * Works both as a `transition` and as useSpring() options.
 */
export const SPRING = {
  pop: { type: "spring", stiffness: 500, damping: 28 },
  follow: { type: "spring", stiffness: 500, damping: 40, mass: 0.4 },
  glide: { type: "spring", stiffness: 240, damping: 30, mass: 0.9 },
  drift: { type: "spring", stiffness: 60, damping: 20, mass: 0.8 },
} as const;

/** How long a success/info toast stays (ms). Errors never auto-dismiss; hover/focus pauses the timer. */
export const TOAST_TIMEOUT = 5000;

export const DURATION = {
  instant: 0.15,
  fast: 0.35,
  base: 0.5,
  morph: 0.7,
  slow: 0.9,
} as const;
