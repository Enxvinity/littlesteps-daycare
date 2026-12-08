/**
 * Author: Millie Julianne Padua
 * Date: December 5, 2026
 * File: src/app/portal/announcements/page.tsx
 *
 * Description:
 * This page shows centre-wide announcements to enrolled families. Its input is a
 * visit from a signed-in parent, already verified by the portal layout.
 * Processing sets the browser tab title and page heading. It then renders the
 * AnnouncementList client component, which reads the existing GET
 * /api/announcements endpoint, so no separate parent route is needed. The output
 * is the family-facing notice board for closures, reminders, and events.
 */
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { AnnouncementList } from "@/app/portal/announcements/AnnouncementList";

export const metadata: Metadata = { title: "Announcements" };

export default function ParentAnnouncementsPage() {
  return (
    <>
      <PageHeader title="Announcements" description="News and reminders from the LittleSteps team." />
      <AnnouncementList />
    </>
  );
}
