"use client";

import { SlidingNumber } from "@/components/motion-primitives/sliding-number";
import { IconButton } from "@/components/ui/icon-button";
import { IconMinus, IconPlus } from "@/components/ui/icons";

/**
 * Number stepper (guests, rooms): − value + in a field box. The buttons use aria-disabled at the
 * limits instead of `disabled`, so keyboard focus stays on the button you just pressed rather than
 * dropping to <body>; a press at the limit does nothing. The value is announced politely.
 */
export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  decLabel,
  incLabel,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** Accessible names are "<decLabel> <label>" / "<incLabel> <label>". */
  decLabel: string;
  incLabel: string;
}) {
  const atMin = value <= min;
  const atMax = value >= max;
  return (
    <div className="field" role="group" aria-label={label}>
      <span className="field-label">{label}</span>
      <div className="flex items-center justify-between gap-2">
        <IconButton label={`${decLabel} ${label}`} fillOnHover className="text-ink" aria-disabled={atMin || undefined} onClick={() => !atMin && onChange(value - 1)}>
          <IconMinus size={15} />
        </IconButton>
        <output className="text-lg font-semibold" aria-live="polite">
          <SlidingNumber value={value} />
        </output>
        <IconButton label={`${incLabel} ${label}`} fillOnHover className="text-ink" aria-disabled={atMax || undefined} onClick={() => !atMax && onChange(value + 1)}>
          <IconPlus size={15} />
        </IconButton>
      </div>
    </div>
  );
}
