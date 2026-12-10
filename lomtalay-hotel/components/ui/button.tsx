"use client";

import type { AnchorHTMLAttributes, ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import { buttonClass, type ButtonStyle } from "./button-class";

/**
 * Button — every pill action on the site. Pass `href` for a link with the same look.
 *  - disabled / loading use aria-disabled, not `disabled`: the button keeps focus (keyboard users
 *    don't fall back to <body>) and the click is swallowed here.
 *  - loading: aria-busy, a spinner over the label; the label stays (invisible) so the width holds.
 *  - shape "circle" has no visible text: `label` becomes its accessible name.
 * Styles live in buttonClass() (button-class.ts, server-safe) and .btn-* in globals.css.
 */
interface Base extends Omit<ButtonStyle, "shape"> {
  children: ReactNode;
  className?: string;
  loading?: boolean;
  disabled?: boolean;
}
/** A circle has no visible text, so its accessible name is required. */
type Common = Base & ({ shape?: "pill"; label?: never } | { shape: "circle"; label: string });
type AsButton = Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled" | "children" | "className"> & { href?: undefined; ref?: Ref<HTMLButtonElement> };
type AsLink = Common & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "className"> & { href: string; ref?: Ref<HTMLAnchorElement> };
export type ButtonProps = AsButton | AsLink;

export function Button(props: ButtonProps) {
  const { variant, size, shape, block, compact, elevated, loading = false, disabled = false, label, className = "", children, ...rest } = props;
  const inert = loading || disabled;
  const cls = `${buttonClass({ variant, size, shape, block, compact, elevated })} ${className}`.trim();
  // only keys we actually set: a caller's own aria-label (in rest) must survive when label is unset
  const a11y = {
    ...(label !== undefined && { "aria-label": label }),
    ...(inert && { "aria-disabled": true }),
    ...(loading && { "aria-busy": true }),
  };
  const body = loading ? (
    <>
      {/* same gap as the button, so icon + text keep their spacing (and the width) while hidden */}
      <span className="inline-flex items-center gap-[inherit] opacity-0">{children}</span>
      <span aria-hidden="true" className="btn-spinner" />
    </>
  ) : (
    children
  );

  if (rest.href !== undefined) {
    const { onClick, ref, href, ...anchor } = rest as AsLink;
    return (
      // inert: no href at all, so middle-click / Ctrl+click / "open in new tab" can't follow it either;
      // role + tabIndex keep it a focusable, announced (disabled) link
      <a
        {...anchor}
        {...a11y}
        ref={ref}
        href={inert ? undefined : href}
        role={inert ? "link" : anchor.role}
        tabIndex={inert ? 0 : anchor.tabIndex}
        className={cls}
        onClick={(e: MouseEvent<HTMLAnchorElement>) => {
          if (inert) return e.preventDefault();
          onClick?.(e);
        }}
      >
        {body}
      </a>
    );
  }
  const { onClick, ref, type = "button", ...button } = rest as AsButton;
  return (
    <button
      {...button}
      {...a11y}
      ref={ref}
      type={type}
      className={cls}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        // a submit button would still submit its form: stop that too
        if (inert) return e.preventDefault();
        onClick?.(e);
      }}
    >
      {body}
    </button>
  );
}
