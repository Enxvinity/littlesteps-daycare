/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/portal/layout.tsx
 *
 * Description:
 * This server layout protects and frames the enrolled parent portal under
 * /portal. Its input is the current request's Supabase session. Processing calls
 * requireRole(["parent"]), which validates the session with Supabase Auth and
 * redirects visitors to /login and staff or the owner to their own areas before
 * any family data is rendered, then builds the mobile-first navigation for the
 * parent pages. The output is the PortalShell wrapped around whichever parent
 * page was requested. The pages inside this folder belong to Track B; this guard
 * is part of the core authentication work so every parent page is protected
 * from the start.
 */
import type { Metadata } from "next";
import { PortalShell } from "@/components/layout/PortalShell";
import { requireRole } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/roles";

export const metadata: Metadata = { title: { default: "Parent portal", template: "%s · LittleSteps" } };

const NAV = [
  { href: "/portal", label: "My children" },
  { href: "/portal/attendance", label: "Attendance" },
  { href: "/portal/announcements", label: "Announcements" },
  { href: "/portal/absences", label: "Report absence" },
];

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["parent"]);
  return (
    <PortalShell areaLabel="Parent portal" homeHref="/portal" userName={user.fullName} roleLabel={ROLE_LABEL[user.role]} navItems={NAV}>
      {children}
    </PortalShell>
  );
}
