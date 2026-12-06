/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/components/ui/Feedback.tsx
 *
 * Description:
 * This file contains small components that communicate status to users: Alert,
 * Badge, Spinner, and LoadingBlock. Their inputs are a tone (success, error,
 * info, or warning for alerts; mint, coral, gray, or outline for badges), the
 * message or label to show, and an optional dismiss callback. Processing maps
 * each tone to palette colours with readable charcoal text, adds the correct
 * ARIA roles so screen readers announce errors immediately and successes
 * politely, and renders a lightweight animated spinner for loading states. The
 * output is clear, consistent feedback after every form submission and data load.
 */
import type { ReactNode } from "react";

// ---- Alert ----
type AlertTone = "success" | "error" | "info" | "warning";

const alertStyles: Record<AlertTone, string> = {
  success: "border-mint bg-mint-soft",
  error: "border-coral bg-coral-soft",
  info: "border-line bg-mist",
  warning: "border-coral bg-white",
};

export function Alert({ tone = "info", children, onDismiss }: { tone?: AlertTone; children: ReactNode; onDismiss?: () => void }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm text-ink ${alertStyles[tone]}`}
    >
      <div>{children}</div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="shrink-0 font-semibold text-ink-soft hover:text-ink" aria-label="Dismiss message">
          ✕
        </button>
      )}
    </div>
  );
}

// ---- Badge ----
type BadgeTone = "mint" | "coral" | "gray" | "outline";

const badgeStyles: Record<BadgeTone, string> = {
  mint: "bg-mint text-ink",
  coral: "bg-coral text-ink",
  gray: "bg-mist text-ink-soft",
  outline: "border border-line text-ink-soft",
};

export function Badge({ tone = "gray", children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeStyles[tone]}`}>{children}</span>;
}

// ---- Loading ----
export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-ink-soft" role="status">
      <span className="size-4 animate-spin rounded-full border-2 border-slate border-t-transparent" aria-hidden />
      {label}…
    </span>
  );
}

export function LoadingBlock({ label }: { label?: string }) {
  return (
    <div className="flex justify-center py-10">
      <Spinner label={label} />
    </div>
  );
}
