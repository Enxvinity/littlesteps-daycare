/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/admin/layout.tsx
 *
 * Description:
 * This server layout protects and frames every page of the owner dashboard
 * under /admin. Its input is the incoming request's Supabase session. Processing
 * calls requireRole(["owner"]), which validates the session with Supabase Auth
 * and redirects visitors to /login and staff or parents to their own home page
 * before any owner data is rendered; this repeats the proxy's check on the
 * server so the page is safe even if the proxy is bypassed. The output is the
 * PortalShell with the owner's navigation (overview, applications, waitlist,
 * accounts, site content, messages) plus a shortcut into the staff tools.
 */
import type { Metadata } from "next";
import { PortalShell } from "@/components/layout/PortalShell";
import { requireRole } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/roles";

export const metadata: Metadata = { title: { default: "Owner dashboard", template: "%s · Owner · LittleSteps" } };

// ---- Owner navigation ----
const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/applications", label: "Applications" },
  { href: "/admin/waitlist", label: "Waitlist" },
  { href: "/admin/accounts", label: "Accounts" },
  { href: "/admin/content", label: "Programs & content" },
  { href: "/admin/messages", label: "Messages" },
];

const EXTRA = [
  { href: "/staff", label: "Staff tools" },
  { href: "/", label: "View website" },
];

// ---- Guard the whole /admin area, then render the shell ----
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["owner"]);
  return (
    <PortalShell areaLabel="Owner dashboard" homeHref="/admin" userName={user.fullName} roleLabel={ROLE_LABEL[user.role]} navItems={NAV} extraLinks={EXTRA}>
      {children}
    </PortalShell>
  );
}
