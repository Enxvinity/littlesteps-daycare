/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/components/ui/ConfirmButton.tsx
 *
 * Description:
 * This client component is a two-step button used for destructive actions such
 * as deleting a report or removing a family from the waitlist. Its inputs are
 * the button label, the confirmation label, and an async onConfirm function.
 * Processing keeps an "armed" flag in React state: the first click arms the
 * button and changes its text, a second click within five seconds runs the
 * action while showing a loading spinner, and the button quietly disarms itself
 * if the user does nothing. The output is a safe, accessible alternative to
 * browser pop-up dialogs that works the same on touch screens and desktops.
 */
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

type ConfirmButtonProps = {
  label: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void> | void;
  size?: "sm" | "md";
  disabled?: boolean;
};

export function ConfirmButton({ label, confirmLabel = "Tap again to confirm", onConfirm, size = "sm", disabled }: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);

  // ---- Auto-disarm after 5 seconds ----
  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 5000);
    return () => window.clearTimeout(timer);
  }, [armed]);

  async function handleClick() {
    if (!armed) {
      setArmed(true);
      return;
    }
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      setArmed(false);
    }
  }

  return (
    <Button type="button" variant={armed ? "urgent" : "danger"} size={size} loading={busy} disabled={disabled} onClick={handleClick}>
      {armed ? confirmLabel : label}
    </Button>
  );
}
