"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/config/site";
import { Button } from "@/components/ui/button";
import type { ButtonSize, ButtonVariant } from "@/components/ui/button-class";
import { IconChevron } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast";
import { BUTTON_SHOWCASE_COPY as COPY } from "./copy";

import { Surface } from "@/components/ui/surface";
const VARIANTS: ButtonVariant[] = ["primary", "pearl", "quiet", "glass"];
const SIZES: ButtonSize[] = ["sm", "md", "lg", "xl"];

/** Styleguide demo: every variant × size, circles, a dark surface, and the disabled/loading states. */
export function ButtonShowcase({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const [loading, setLoading] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // the disabled demos have real handlers, so a test can prove the click is swallowed
  const { toast } = useToast();

  return (
    <div className="space-y-8">
      {SIZES.map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          <span className="w-8 text-sm text-ink-soft">{size}</span>
          {VARIANTS.map((variant) => (
            <Button key={variant} variant={variant} size={size}>
              {t.variants[variant]}
            </Button>
          ))}
          <Button variant="quiet" shape="circle" size={size} label={t.prev}>
            <IconChevron dir="left" />
          </Button>
          <Button shape="circle" size={size} label={t.next}>
            <IconChevron />
          </Button>
        </div>
      ))}

      <Surface tone="deep" className="flex flex-wrap items-center gap-3">
        <span className="w-full text-sm text-canvas/70">{t.onDark}</span>
        <Button variant="pearl">{t.variants.pearl}</Button>
        <Button variant="quiet">{t.variants.quiet}</Button>
      </Surface>

      <div className="flex flex-wrap items-center gap-3">
        <span className="w-full text-sm text-ink-soft">{t.states}</span>
        <Button disabled onClick={() => toast({ tone: "error", title: "disabled button fired" })}>
          {t.disabled}
        </Button>
        <Button variant="quiet" href="#buttons-title" disabled>
          {t.disabled}
        </Button>
        <Button
          loading={loading}
          onClick={() => {
            setLoading(true);
            timer.current = window.setTimeout(() => setLoading(false), 1500);
          }}
        >
          {t.loading}
        </Button>
      </div>
    </div>
  );
}
