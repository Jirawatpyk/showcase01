"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import type { Locale } from "@/config/site";
import { Dialog, DialogBody, DialogHeader } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { FEEDBACK_SHOWCASE_COPY as COPY } from "./copy";

import { Button } from "@/components/ui/button";
/** Styleguide demo: one button per toast tone, and a dialog that raises a toast over itself. */
export function FeedbackShowcase({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const show = {
    success: () => toast({ tone: "success", ...t.toasts.success }),
    info: () => toast({ tone: "info", ...t.toasts.info }),
    error: () => toast({ tone: "error", title: t.toasts.error.title, description: t.toasts.error.description, action: { label: t.toasts.error.action } }),
  };

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="quiet" onClick={show.success}>
        {t.success}
      </Button>
      <Button variant="quiet" onClick={show.info}>
        {t.info}
      </Button>
      <Button variant="quiet" onClick={show.error}>
        {t.error}
      </Button>
      <Button onClick={() => setOpen(true)}>{t.dialog}</Button>

      <AnimatePresence>
        {open && (
          <Dialog key="demo" onClose={() => setOpen(false)} presentation="center" size="sm" labelledBy="feedback-dialog-title">
            <DialogBody className="p-6">
              <DialogHeader id="feedback-dialog-title" title={t.dialogTitle} closeLabel={t.close} />
              <Button block onClick={show.error}>
                {t.inDialog}
              </Button>
            </DialogBody>
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
}
