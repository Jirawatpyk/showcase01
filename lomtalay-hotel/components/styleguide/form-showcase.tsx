"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/config/site";
import { rooms } from "@/content/catalog";
import { Checkbox, DateInput, Field, Select, Stepper, TextArea, TextInput, useTouched } from "@/components/ui/form";
import { FORM_SHOWCASE_COPY as COPY } from "./copy";
import { StatusMessage } from "@/components/ui/status-message";
import { Button } from "@/components/ui/button";

/**
 * A sample enquiry form that exercises every form component (and the e2e tests). It does not send
 * anything: a real hotel wires the submit to LINE/WhatsApp, a form service or a Worker.
 * Rules shown here: validate on blur and on submit, focus the first invalid field, mark optional
 * fields instead of starring required ones.
 */

type Key = "name" | "email" | "consent";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function FormShowcase({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const [v, setV] = useState({ name: "", email: "", phone: "", date: "", room: "", guests: 2, message: "", consent: false });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const { touched, touch, touchAll } = useTouched<Key>();
  const formRef = useRef<HTMLFormElement>(null);

  const problems: Partial<Record<Key, string>> = {
    ...(v.name.trim() ? {} : { name: t.errors.name }),
    ...(EMAIL.test(v.email) ? {} : { email: t.errors.email }),
    ...(v.consent ? {} : { consent: t.errors.consent }),
  };
  const shown = (k: Key) => (touched[k] ? problems[k] : undefined);
  const set = <K extends keyof typeof v>(k: K, value: (typeof v)[K]) => {
    setV((s) => ({ ...s, [k]: value }));
    setSent(false);
  };

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    touchAll(["name", "email", "consent"]);
    if (Object.keys(problems).length) {
      // after React paints the errors, move focus to the first invalid control
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    // a demo "request": the button shows its loading state, then the result is announced
    setSent(false);
    setSending(true);
    timer.current = window.setTimeout(() => {
      setSending(false);
      setSent(true);
    }, 600);
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid max-w-2xl items-start gap-4 sm:grid-cols-2">
      <Field label={t.name} required error={shown("name")} className="sm:col-span-2">
        <TextInput autoComplete="name" value={v.name} onChange={(e) => set("name", e.target.value)} onBlur={() => touch("name")} />
      </Field>
      <Field label={t.email} hint={t.emailHint} required error={shown("email")}>
        <TextInput type="email" autoComplete="email" inputMode="email" value={v.email} onChange={(e) => set("email", e.target.value)} onBlur={() => touch("email")} />
      </Field>
      <Field label={t.phone} optional optionalLabel={t.optional}>
        <TextInput type="tel" autoComplete="tel" inputMode="tel" value={v.phone} onChange={(e) => set("phone", e.target.value)} />
      </Field>
      <Field label={t.date} optional optionalLabel={t.optional}>
        <DateInput value={v.date} onChange={(date) => set("date", date)} />
      </Field>
      <Field label={t.room} optional optionalLabel={t.optional}>
        <Select value={v.room} placeholder={t.roomPlaceholder} options={rooms.map((r) => ({ value: r.slug, label: r.name[locale] }))} onChange={(e) => set("room", e.target.value)} />
      </Field>
      <Stepper label={t.guests} value={v.guests} min={1} max={6} onChange={(n) => set("guests", n)} decLabel={t.dec} incLabel={t.inc} />
      <Field label={t.branch} hint={t.branchHint} disabled>
        <TextInput value="" placeholder="—" readOnly />
      </Field>
      <Field label={t.message} optional optionalLabel={t.optional} className="sm:col-span-2">
        <TextArea value={v.message} maxLength={500} showCount onChange={(e) => set("message", e.target.value)} />
      </Field>
      <Checkbox checked={v.consent} onChange={(c) => { set("consent", c); touch("consent"); }} required error={shown("consent")} className="sm:col-span-2">
        {t.consent}
      </Checkbox>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <Button type="submit" loading={sending}>
          {t.submit}
        </Button>
        <StatusMessage tone="success" className="text-sm">
          {sent && t.sent}
        </StatusMessage>
      </div>
    </form>
  );
}

