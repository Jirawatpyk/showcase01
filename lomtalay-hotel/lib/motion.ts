/**
 * Motion tokens for JS animation (Motion / WAAPI). The CSS side lives in app/globals.css
 * (`--ease-out-soft`, `--duration-photo`); keep the two in step.
 *
 * One easing for everything that moves on its own, springs only for things the guest "holds"
 * (numbers, sheets, chips). Durations come in five steps; pick by distance and importance:
 *  - instant  exits and tiny confirmations (a tick appearing)
 *  - fast     overlays fading, small state changes
 *  - base     most UI transitions: panels, labels, captions
 *  - morph    shared-layout moves where an element travels across the screen
 *  - slow     deliberate reveals (map routes, the room photo clip)
 */
export const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const;
/** Same curve as a CSS string, for WAAPI `element.animate()`. */
export const EASE_OUT_SOFT_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Springs for things the guest "holds". `sheet`: a bottom sheet settling into place. */
export const SPRING = {
  sheet: { type: "spring", stiffness: 240, damping: 30, mass: 0.9 },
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
