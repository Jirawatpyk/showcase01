import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from "react";

/**
 * Round icon-only control — close, previous/next, steppers, chat, menu. One place for the target
 * size (44/48px, WCAG 2.5.8), the press feedback and the surface it sits on.
 *  - tone "outline":     hairline ring on light surfaces (sheets, forms)
 *  - tone "glass-light": frosted paper over photos (dialog close)
 *  - tone "glass-dark":  translucent paper on deep (photo viewer)
 *  - tone "plain":       no surface (header menu)
 *  - spin:               rotates a quarter turn on hover — for close buttons
 *  - fillOnHover:        ink fill on hover — for steppers, where the button is the main control
 * `label` is required: it becomes the accessible name (there is no visible text).
 * Pass `href` to render a link with the same look.
 * Layout (position, responsive visibility) belongs to a wrapper, not to className, so the
 * `grid` display here never fights `hidden`.
 */
type Tone = "outline" | "glass-light" | "glass-dark" | "plain";

// aria-disabled (not disabled) keeps a button focusable at a limit — e.g. a stepper at its max — so
// keyboard focus never drops to <body>; the caller ignores the click.
const BASE =
  "grid shrink-0 place-items-center rounded-full transition-[translate,scale,rotate,background-color,color,box-shadow,opacity] duration-300 ease-out-soft active:scale-90 disabled:pointer-events-none disabled:opacity-30 aria-disabled:cursor-not-allowed aria-disabled:opacity-30 aria-disabled:active:scale-100";
const SIZE = { md: "size-11", lg: "size-12" } as const;
const TONE: Record<Tone, string> = {
  outline: "ring-1 ring-rule-strong/55",
  "glass-light": "bg-paper/90 text-ink shadow-float backdrop-blur",
  "glass-dark": "bg-paper/10 hover:bg-paper/20",
  plain: "",
};

interface Common {
  label: string;
  children: ReactNode;
  size?: keyof typeof SIZE;
  tone?: Tone;
  spin?: boolean;
  fillOnHover?: boolean;
  className?: string;
}

type ButtonProps = Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label"> & { href?: undefined; ref?: Ref<HTMLButtonElement> };
type LinkProps = Common & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "aria-label"> & { href: string; ref?: Ref<HTMLAnchorElement> };

export function IconButton(props: ButtonProps | LinkProps) {
  const { label, children, size = "md", tone = "outline", spin = false, fillOnHover = false, className = "", ...rest } = props;
  const cls = [BASE, SIZE[size], TONE[tone], spin ? "hover:rotate-90" : "", fillOnHover ? "hover:bg-ink hover:text-paper hover:ring-ink aria-disabled:hover:bg-transparent aria-disabled:hover:text-current aria-disabled:hover:ring-rule-strong/55" : "", className]
    .filter(Boolean)
    .join(" ");

  if (rest.href !== undefined) {
    const { ref, ...anchor } = rest as Omit<LinkProps, keyof Common>;
    return (
      <a ref={ref} aria-label={label} className={cls} {...anchor}>
        {children}
      </a>
    );
  }
  const { ref, type = "button", ...button } = rest as Omit<ButtonProps, keyof Common>;
  return (
    <button ref={ref} type={type} aria-label={label} className={cls} {...button}>
      {children}
    </button>
  );
}
