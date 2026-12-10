"use client";

import { createContext, useContext, useId, type ReactNode } from "react";

/**
 * Field — label, control, hint and error as one unit. The label wraps the control (so the whole box
 * is the click target and the accessible name), and the control inside picks up id, aria-invalid,
 * aria-describedby, required and disabled from context: write <TextInput/>, not the wiring.
 *
 * Errors: pass `error` for a message under this field, or `invalid` + `describedBy` to point at a
 * shared message elsewhere (the booking bar's single live line). Mark the few optional fields with
 * `optional` rather than starring every required one.
 */
export interface FieldState {
  id: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

const FieldContext = createContext<FieldState | null>(null);

/** For controls: the surrounding Field's wiring (or a standalone id when used outside a Field). */
export function useField(): FieldState {
  const ctx = useContext(FieldContext);
  const fallback = useId();
  return ctx ?? { id: fallback, invalid: false, required: false, disabled: false };
}

export function Field({
  label,
  hint,
  error,
  invalid = false,
  describedBy,
  required = false,
  optional = false,
  optionalLabel = "optional",
  disabled = false,
  trailing,
  className = "",
  children,
}: {
  label: ReactNode;
  hint?: ReactNode;
  /** Message shown under this field (also marks it invalid). */
  error?: ReactNode;
  /** Mark invalid without a local message (the message lives elsewhere; see describedBy). */
  invalid?: boolean;
  /** Extra id(s) to describe the control, e.g. a form-level message. */
  describedBy?: string;
  required?: boolean;
  optional?: boolean;
  /** Text after the label for optional fields, in the page language. */
  optionalLabel?: string;
  disabled?: boolean;
  /** Something beside the label, e.g. a nights Badge. */
  trailing?: ReactNode;
  /** Placement in the form grid (col-span-2 …). */
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const state: FieldState = {
    id,
    describedBy: [hintId, errorId, describedBy].filter(Boolean).join(" ") || undefined,
    invalid: invalid || Boolean(error),
    required,
    disabled,
  };

  return (
    <div className={`flex flex-col ${hint || error ? "gap-1.5" : ""} ${className}`}>
      <label className="field flex-1" htmlFor={id}>
        <span className={`field-label ${trailing ? "relative flex items-center justify-between gap-2" : ""}`}>
          <span>
            {label}
            {optional && <span className="font-normal"> ({optionalLabel})</span>}
          </span>
          {trailing}
        </span>
        <FieldContext.Provider value={state}>{children}</FieldContext.Provider>
      </label>
      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      {error && <FieldError id={errorId!}>{error}</FieldError>}
    </div>
  );
}

/** Error line with a mark that does not rely on colour alone. */
export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="field-error">
      <span aria-hidden="true">!</span>
      <span>{children}</span>
    </p>
  );
}
