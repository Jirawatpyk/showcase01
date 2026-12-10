"use client";

import { useState, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { IconChevron } from "@/components/ui/icons";
import { useField } from "./field";

/**
 * Controls for use inside <Field>. Each reads id, aria-invalid, aria-describedby, required and
 * disabled from the Field, so markup stays declarative. Text is never below 16px on phones.
 */
// leading: 1.5 on phones, inherited from sm (as the booking bar always had)
const CONTROL = "w-full min-w-0 min-h-8 bg-transparent text-input leading-normal sm:leading-[inherit] text-ink outline-none [color-scheme:light] placeholder:text-ink-soft";

function useWiring() {
  const f = useField();
  return {
    id: f.id,
    "aria-invalid": f.invalid || undefined,
    "aria-describedby": f.describedBy,
    required: f.required || undefined,
    disabled: f.disabled || undefined,
  };
}

type Base<T> = Omit<T, "id" | "aria-invalid" | "aria-describedby" | "required" | "disabled" | "className">;

export function TextInput({ transform, className = "", ...props }: Base<InputHTMLAttributes<HTMLInputElement>> & { transform?: "uppercase"; className?: string }) {
  return (
    <input
      type="text"
      {...useWiring()}
      {...props}
      className={`${CONTROL} ${transform === "uppercase" ? "uppercase placeholder:normal-case" : ""} ${className}`}
    />
  );
}

/** Native date picker (familiar on phones, accessible). lang="en-CA" keeps the ISO, Gregorian (ค.ศ.) value engines expect. */
export function DateInput({ onChange, ...props }: Base<Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange">> & { onChange: (iso: string) => void }) {
  return <input type="date" lang="en-CA" {...useWiring()} {...props} onChange={(e) => onChange(e.target.value)} className={CONTROL} />;
}

export function TextArea({
  rows = 4,
  showCount = false,
  maxLength,
  value,
  ...props
}: Base<TextareaHTMLAttributes<HTMLTextAreaElement>> & { showCount?: boolean; value: string }) {
  const wiring = useWiring();
  const countId = `${wiring.id}-count`;
  const counted = showCount && maxLength !== undefined;
  return (
    <>
      <textarea
        {...wiring}
        aria-describedby={[wiring["aria-describedby"], counted ? countId : undefined].filter(Boolean).join(" ") || undefined}
        rows={rows}
        maxLength={maxLength}
        value={value}
        {...props}
        className={`${CONTROL} resize-y py-1`}
      />
      {counted && (
        // inside the Field's <label>: aria-hidden keeps it out of the name; aria-describedby still reads it once
        <span id={countId} aria-hidden="true" className="self-end text-xs tabular-nums text-ink-soft">
          {value.length}/{maxLength}
        </span>
      )}
    </>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

/** Native <select> (full-screen picker on phones) with the site's chevron. */
export function Select({
  options,
  placeholder,
  value,
  ...props
}: Base<SelectHTMLAttributes<HTMLSelectElement>> & { options: SelectOption[]; placeholder?: string; value: string }) {
  return (
    <span className="relative flex items-center">
      <select {...useWiring()} value={value} {...props} className={`${CONTROL} cursor-pointer appearance-none pr-8 ${value ? "" : "text-ink-soft"}`}>
        {placeholder !== undefined && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value} className="text-ink">
            {o.label}
          </option>
        ))}
      </select>
      <span aria-hidden="true" className="pointer-events-none absolute right-0 rotate-90 text-ink-soft">
        <IconChevron dir="right" size={16} />
      </span>
    </span>
  );
}

/** Small helper for forms: validate on blur and on submit, never while the guest is still typing. */
export function useTouched<K extends string>() {
  const [touched, setTouched] = useState<Partial<Record<K, boolean>>>({});
  return {
    touched,
    touch: (key: K) => setTouched((t) => ({ ...t, [key]: true })),
    touchAll: (keys: K[]) => setTouched(Object.fromEntries(keys.map((k) => [k, true])) as Partial<Record<K, boolean>>),
  };
}
