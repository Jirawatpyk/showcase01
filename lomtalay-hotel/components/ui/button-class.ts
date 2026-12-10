/**
 * Classes for the pill buttons (look in app/globals.css: .btn-*). Server-safe: no hooks, so links in
 * server components and motion elements can share the look. Prefer <Button> for real controls.
 *  - variant "primary": ink fill, the main action of a view
 *  - variant "pearl":   mother-of-pearl, the hero/featured action
 *  - variant "quiet":   hairline outline that follows its surface (.on-dark / .on-light)
 *  - variant "glass":   frosted paper over a photo
 *  - size: sm 44 / md 48 / lg 52 / xl 56px (--btn-h-*). Default lg for filled, md for outlined.
 *  - shape "circle": square-round icon button with the pill's sheen (needs a label)
 *  - compact: tighter side padding (px-5) for crowded bars; sm is always compact
 *  - elevated: floats over any section, so it gets a shadow and a two-tone focus ring
 * Don't pass padding/height through className: Tailwind orders its CSS by utility, not by the order
 * in the string, so a className px-5 can lose to the size's px-7. Use these options instead.
 */
export type ButtonVariant = "primary" | "pearl" | "quiet" | "glass";
export type ButtonSize = "sm" | "md" | "lg" | "xl";
export type ButtonShape = "pill" | "circle";

export interface ButtonStyle {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  block?: boolean;
  compact?: boolean;
  elevated?: boolean;
}

const VARIANT: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  pearl: "btn-pearl",
  quiet: "btn-quiet",
  glass: "btn-glass",
};
const DEFAULT_SIZE: Record<ButtonVariant, ButtonSize> = { primary: "lg", pearl: "lg", quiet: "md", glass: "md" };
const PILL: Record<ButtonSize, string> = {
  sm: "min-h-(--btn-h-sm)",
  md: "min-h-(--btn-h-md)",
  lg: "min-h-(--btn-h-lg)",
  xl: "min-h-(--btn-h-xl) text-[1.05rem]",
};
const CIRCLE: Record<ButtonSize, string> = {
  sm: "size-(--btn-h-sm) px-0",
  md: "size-(--btn-h-md) px-0",
  lg: "size-(--btn-h-lg) px-0",
  xl: "size-(--btn-h-xl) px-0",
};
const ELEVATED = "shadow-float focus-visible:shadow-[0_0_0_3px_var(--color-paper),0_0_0_5px_var(--color-ink)] focus-visible:outline-none";

export function buttonClass({ variant = "primary", size, shape = "pill", block = false, compact = false, elevated = false }: ButtonStyle = {}) {
  const s = size ?? DEFAULT_SIZE[variant];
  const shapeClass = shape === "circle" ? CIRCLE[s] : `${PILL[s]} ${compact || s === "sm" ? "px-5" : "px-7"}`;
  return [VARIANT[variant], shapeClass, block && "w-full", elevated && ELEVATED].filter(Boolean).join(" ");
}
