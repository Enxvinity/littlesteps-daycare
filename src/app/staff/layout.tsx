/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/staff/layout.tsx
 *
 * Description:
 * This server layout protects and frames the staff operations portal under
 * /staff. Its input is the current request's Supabase session. Processing calls
 * requireRole(["owner", "staff"]) so educators and the owner may enter while
 * parents are sent to their own portal and visitors to the sign-in page, then
 * builds the navigation (attendance, daily reports, announcements, absence
 * notices) and adds a shortcut back to the owner dashboard when the owner is
 * using the staff tools. The output is the PortalShell wrapped around whichever
 * staff page was requested, sized for tablets at the front door.
 */
import type { Metadata } from "next";
import { PortalShell } from "@/components/layout/PortalShell";
import { requireRole } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/roles";

export const metadata: Metadata = { title: { default: "Staff portal", template: "%s · Staff · LittleSteps" } };

const NAV = [
  { href: "/staff", label: "Attendance" },
  { href: "/staff/reports", label: "Daily reports" },
  { href: "/staff/announcements", label: "Announcements" },
  { href: "/staff/absences", label: "Absence notices" },
];

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["owner", "staff"]);
  const extra = user.role === "owner" ? [{ href: "/admin", label: "Owner dashboard" }] : [];

  return (
    <PortalShell areaLabel="Staff portal" homeHref="/staff" userName={user.fullName} roleLabel={ROLE_LABEL[user.role]} navItems={NAV} extraLinks={extra}>
      {children}
    </PortalShell>
  );
}
