/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/components/layout/Logo.tsx
 *
 * Description:
 * This component renders the LittleSteps brand mark and wordmark. Its inputs are
 * an optional link destination and an optional flag to hide the wordmark on very
 * small screens. Processing draws a small inline SVG of two footprints on a mint
 * tile (no image request needed) beside the bold "LittleSteps" name, and wraps
 * both in a Next.js Link so the logo always returns the visitor to the chosen
 * page. The output is a crisp, accessible logo whose link text is announced as
 * "LittleSteps home" by screen readers.
 */
import Link from "next/link";

// ---- Brand mark (inline SVG, no image request) ----
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="12" fill="#4DFFBC" />
      {/* Left footprint */}
      <ellipse cx="14.5" cy="24" rx="4.2" ry="6.2" fill="#18181B" />
      <circle cx="11.2" cy="15.2" r="1.4" fill="#18181B" />
      <circle cx="14.4" cy="14.2" r="1.4" fill="#18181B" />
      <circle cx="17.5" cy="15" r="1.3" fill="#18181B" />
      {/* Right footprint, one step ahead */}
      <ellipse cx="26" cy="18" rx="4.2" ry="6.2" fill="#18181B" />
      <circle cx="22.8" cy="9.4" r="1.4" fill="#18181B" />
      <circle cx="26" cy="8.4" r="1.4" fill="#18181B" />
      <circle cx="29.1" cy="9.2" r="1.3" fill="#18181B" />
    </svg>
  );
}

// ---- Mark + wordmark, linked ----
export function Logo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="LittleSteps home">
      <LogoMark />
      <span className={`text-lg font-extrabold tracking-tight text-ink ${compact ? "hidden sm:inline" : ""}`}>LittleSteps</span>
    </Link>
  );
}
