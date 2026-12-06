/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/components/ui/Button.tsx
 *
 * Description:
 * This file provides the Button and ButtonLink components used on every screen.
 * Their inputs are a visual variant (primary mint, urgent coral, secondary
 * outline, or quiet ghost), a size, an optional loading flag, and the normal
 * button or link props such as onClick, type, href, and children. Processing
 * combines those choices into a consistent set of Tailwind classes, always
 * pairing charcoal text with the mint and coral fills so labels meet contrast
 * guidelines, and disables the button while an action is in progress so users
 * cannot submit the same form twice. The output is an accessible <button> or
 * Next.js <Link> element that looks identical across the website and portals.
 */
import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

type Variant = "primary" | "urgent" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

// ---- Shared class builder ----
const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary: "bg-mint text-ink hover:bg-[#33f2ab] border border-mint",
  urgent: "bg-coral text-ink hover:bg-[#ff6a6a] border border-coral",
  secondary: "bg-white text-ink border border-line hover:border-ink",
  ghost: "bg-transparent text-ink hover:bg-mist border border-transparent",
  danger: "bg-white text-coral-deep border border-coral hover:bg-coral-soft",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-13 px-7 text-base",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", extra = ""): string {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`.trim();
}

// ---- <button> ----
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children: ReactNode;
};

export function Button({ variant = "primary", size = "md", loading = false, className = "", children, disabled, ...rest }: ButtonProps) {
  return (
    <button className={buttonClasses(variant, size, className)} disabled={disabled || loading} {...rest}>
      {loading && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />}
      {children}
    </button>
  );
}

// ---- <Link> styled as a button ----
type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size };

export function ButtonLink({ variant = "primary", size = "md", className = "", ...rest }: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, size, className)} {...rest} />;
}
