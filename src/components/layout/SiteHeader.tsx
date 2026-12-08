/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/components/layout/SiteHeader.tsx
 *
 * Description:
 * This client component is the top navigation bar for the public website. Its
 * inputs are the current URL path (from usePathname) and the visitor's sign-in
 * state, which it checks in the browser with Supabase Auth after the page loads
 * so the public pages themselves can stay cached. Processing highlights the
 * active link, toggles a full-width mobile menu with useState, closes that menu
 * after navigation, and swaps the "Parent & staff sign in" button for a "My
 * dashboard" button when someone is already signed in. The output is a
 * responsive, keyboard-accessible header with an "Apply now" call to action.
 */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/layout/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const NAV_LINKS = [
  { href: "/programs", label: "Programs & Fees" },
  { href: "/about", label: "About & Staff" },
  { href: "/contact", label: "Contact & FAQ" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  // ---- Check the session in the browser (keeps public pages cacheable) ----
  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(Boolean(session)));
    return () => listener.subscription.unsubscribe();
  }, []);

  const accountLink = signedIn
    ? { href: "/login", label: "My dashboard" }
    : { href: "/login", label: "Parent & staff sign in" };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        {/* ---- Desktop navigation ---- */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`border-b-2 px-1 py-1 text-[15px] font-medium transition-colors ${
                  active ? "border-mint text-ink" : "border-transparent text-ink-soft hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ButtonLink href={accountLink.href} variant="secondary" size="sm">
            {accountLink.label}
          </ButtonLink>
          <ButtonLink href="/enroll" variant="urgent" size="sm">
            Apply now
          </ButtonLink>
        </div>

        {/* ---- Mobile menu toggle ---- */}
        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-lg border border-line lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
            {menuOpen ? (
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {/* ---- Mobile menu panel ---- */}
      {menuOpen && (
        <nav id="mobile-menu" className="border-t border-line bg-white px-4 pb-5 pt-2 lg:hidden" aria-label="Mobile">
          <ul className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={() => setMenuOpen(false)} className="block border-b border-line py-3 text-base font-medium text-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-2">
            <ButtonLink href="/enroll" variant="urgent" onClick={() => setMenuOpen(false)}>
              Apply now
            </ButtonLink>
            <ButtonLink href={accountLink.href} variant="secondary" onClick={() => setMenuOpen(false)}>
              {accountLink.label}
            </ButtonLink>
          </div>
        </nav>
      )}
    </header>
  );
}
