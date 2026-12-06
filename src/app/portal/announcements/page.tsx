/**
 * Author: [TEAMMATE PLACEHOLDER — Track B: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/portal/announcements/page.tsx
 *
 * Description:
 * This page will show centre-wide announcements to enrolled families. Its input
 * will be the list returned by the existing GET /api/announcements endpoint,
 * which any signed-in user may read (staff create announcements from the staff
 * portal). Processing will show pinned announcements first with a mint "Pinned"
 * badge, then the rest newest first, each with its title, date, author, and
 * message, keeping line breaks. The output will be the family-facing notice
 * board for closures, reminders, and events.
 */
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { ScaffoldNotice } from "@/components/scaffold/ScaffoldNotice";

export const metadata: Metadata = { title: "Announcements" };

export default function ParentAnnouncementsPage() {
  return (
    <>
      <PageHeader title="Announcements" description="News and reminders from the LittleSteps team." />
      <ScaffoldNotice
        track="B"
        title="Parent announcements"
        tasks={[
          "GET /api/announcements already works for parents — no new route needed.",
          "Create a client component that calls useApi<AnnouncementWithAuthor[]>('/api/announcements').",
          "Render cards: title, Pinned badge, formatDateTime(published_at), author_name, body (whitespace-pre-line).",
        ]}
      />
    </>
  );
}
