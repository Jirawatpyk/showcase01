"use client";

import { useId, type ReactNode } from "react";
import { FieldError } from "./field";

/**
 * Checkbox with a long, linkable label (consent, newsletter). Native input in tide, a 44px row,
 * the error (if any) under it and tied with aria-describedby.
 */
export function Checkbox({
  checked,
  onChange,
  required = false,
  disabled = false,
  error,
  className = "",
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  required?: boolean;
  disabled?: boolean;
  error?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={className}>
      <label className="checkbox" htmlFor={id}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          required={required || undefined}
          disabled={disabled || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
        />
        <span className="text-sm text-ink">{children}</span>
      </label>
      {error && <FieldError id={errorId!}>{error}</FieldError>}
    </div>
  );
}
