/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/components/layout/PortalShell.tsx
 *
 * Description:
 * This client component is the shared frame around the owner dashboard, the
 * staff portal, and the parent portal. Its inputs are the signed-in person's
 * name and role label, the list of navigation links for that area, the page
 * content, and optional links to other areas the person may also use (for
 * example the owner's shortcut into staff tools). Processing reads the current
 * path with usePathname to highlight the active section, shows a fixed sidebar on
 * large screens and a horizontally scrollable tab bar on phones and tablets, and
 * provides a sign-out button that posts to the server so cookies are cleared
 * securely. The output is a consistent, mobile-friendly workspace layout.
 */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/Logo";
import { Avatar } from "@/components/ui/Avatar";

export type PortalNavItem = { href: string; label: string };

type PortalShellProps = {
  areaLabel: string;
  homeHref: string;
  userName: string;
  roleLabel: string;
  navItems: PortalNavItem[];
  extraLinks?: PortalNavItem[];
  children: ReactNode;
};

export function PortalShell({ areaLabel, homeHref, userName, roleLabel, navItems, extraLinks = [], children }: PortalShellProps) {
  const pathname = usePathname();

  // Exact match for the area's home link, prefix match for sub-pages.
  const isActive = (href: string) => (href === homeHref ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  const signOut = (
    <form action="/auth/signout" method="post">
      <button type="submit" className="text-sm font-semibold text-ink-soft hover:text-coral-deep">
        Sign out
      </button>
    </form>
  );

  return (
    <div className="min-h-dvh bg-mist lg:grid lg:grid-cols-[260px_1fr]">
      {/* ---- Sidebar (large screens) ---- */}
      <aside className="hidden border-r border-line bg-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:justify-between lg:p-5">
        <div>
          <Logo href={homeHref} />
          <p className="mt-6 px-3 text-xs font-bold uppercase tracking-wide text-slate">{areaLabel}</p>
          <nav className="mt-2 flex flex-col gap-1" aria-label={areaLabel}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors ${
                  isActive(item.href) ? "bg-mint text-ink" : "text-ink-soft hover:bg-mist hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {extraLinks.length > 0 && (
            <div className="mt-6 border-t border-line pt-4">
              {extraLinks.map((item) => (
                <Link key={item.href} href={item.href} className="block rounded-xl px-3 py-2 text-sm font-medium text-ink-soft hover:bg-mist hover:text-ink">
                  {item.label} →
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-line p-3">
          <Avatar name={userName} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{userName}</p>
            <p className="text-xs text-ink-soft">{roleLabel}</p>
          </div>
          {signOut}
        </div>
      </aside>

      {/* ---- Top bar + tabs (phones and tablets) ---- */}
      <div className="sticky top-0 z-30 border-b border-line bg-white lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Logo href={homeHref} compact />
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-ink-soft">{userName.split(" ")[0]}</span>
            {signOut}
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2" aria-label={areaLabel}>
          {[...navItems, ...extraLinks].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ${
                isActive(item.href) ? "bg-mint text-ink" : "bg-mist text-ink-soft"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* ---- Page content ---- */}
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
