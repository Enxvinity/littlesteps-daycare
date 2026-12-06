/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/components/ui/FormControls.tsx
 *
 * Description:
 * This file contains the form building blocks shared by every LittleSteps form:
 * Field, Input, Textarea, Select, and Checkbox. Their inputs are a visible label,
 * an optional hint, an optional validation error message, and the standard HTML
 * attributes for the underlying control (name, value, onChange, required, and
 * so on). Processing links each label, hint, and error to its control with
 * generated ids and aria attributes so screen readers announce them, and applies
 * consistent sizing, borders, and a coral error state. The output is a set of
 * accessible, touch-friendly inputs that behave the same on phones, tablets,
 * and desktops.
 */
"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

const controlBase =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-slate focus:border-ink focus:outline-none disabled:bg-mist";

function controlClasses(hasError: boolean) {
  return `${controlBase} ${hasError ? "border-coral" : "border-line"}`;
}

// ---- Field wrapper: label + control + hint/error ----
type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode;
};

export function Field({ label, hint, error, required, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
        {required && <span className="ml-0.5 text-coral-deep" aria-hidden> *</span>}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {hint && !error && (
        <p id={hintId} className="text-xs text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-xs font-medium text-coral-deep" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// ---- Individual controls (used inside Field) ----
type ControlExtras = { invalid?: boolean };

export function Input({ invalid = false, className = "", ...rest }: InputHTMLAttributes<HTMLInputElement> & ControlExtras) {
  return <input className={`${controlClasses(invalid)} ${className}`} aria-invalid={invalid || undefined} {...rest} />;
}

export function Textarea({ invalid = false, className = "", rows = 4, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & ControlExtras) {
  return <textarea rows={rows} className={`${controlClasses(invalid)} ${className}`} aria-invalid={invalid || undefined} {...rest} />;
}

export function Select({ invalid = false, className = "", children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & ControlExtras) {
  return (
    <select className={`${controlClasses(invalid)} ${className}`} aria-invalid={invalid || undefined} {...rest}>
      {children}
    </select>
  );
}

export function Checkbox({ label, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-[15px] text-ink">
      <input type="checkbox" className="size-5 rounded border-line accent-[#00a86b]" {...rest} />
      {label}
    </label>
  );
}

// Picks the first message for a field from an API fieldErrors object.
export function firstError(errors: Record<string, string[] | undefined> | undefined, key: string): string | undefined {
  return errors?.[key]?.[0];
}
