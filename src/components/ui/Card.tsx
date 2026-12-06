/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/components/ui/Card.tsx
 *
 * Description:
 * This file provides layout components used to organise content: Card,
 * PageHeader, StatTile, and EmptyState. Their inputs are child content, titles,
 * descriptions, numeric values, optional action buttons, and an optional tone
 * that highlights a value needing attention. Processing wraps that content in
 * white surfaces with light gray borders, consistent spacing, and responsive
 * typography, and places page-level actions beside the title on wide screens but
 * underneath it on phones. The output is a predictable visual rhythm for every
 * dashboard, list, and form across the owner, staff, parent, and public pages.
 */
import type { ReactNode } from "react";

// ---- Card ----
export function Card({ children, className = "", as: Tag = "section" }: { children: ReactNode; className?: string; as?: "section" | "div" | "article" }) {
  return <Tag className={`rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-6 ${className}`}>{children}</Tag>;
}

export function CardTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-bold text-ink">{children}</h2>
      {action}
    </div>
  );
}

// ---- Page header ----
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

// ---- Stat tile ----
export function StatTile({ label, value, hint, tone = "default" }: { label: string; value: ReactNode; hint?: string; tone?: "default" | "alert" | "good" }) {
  const accent = tone === "alert" ? "border-l-coral" : tone === "good" ? "border-l-mint" : "border-l-line";
  return (
    <div className={`rounded-2xl border border-line border-l-4 ${accent} bg-white p-4 sm:p-5`}>
      <p className="text-sm font-medium text-ink-soft">{label}</p>
      <p className="mt-1 text-3xl font-extrabold text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

// ---- Empty state ----
export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-10 text-center">
      <p className="font-semibold text-ink">{title}</p>
      {description && <p className="mt-1 max-w-md text-sm text-ink-soft">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
