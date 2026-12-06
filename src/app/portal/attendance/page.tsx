/**
 * Author: [TEAMMATE PLACEHOLDER — Track B: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/portal/attendance/page.tsx
 *
 * Description:
 * This page will show the signed-in parent when each of their children arrived
 * and left over the last two weeks. Its input will be the attendance history
 * from GET /api/parent/attendance, optionally filtered to one child. Processing
 * will group records by day, format arrival and departure times in Calgary time,
 * and show "Still at the centre" when a child is checked in but not yet out. The
 * output will be a simple, readable attendance log the family can check from
 * their phone.
 */
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { ScaffoldNotice } from "@/components/scaffold/ScaffoldNotice";

export const metadata: Metadata = { title: "Attendance" };

export default function ParentAttendancePage() {
  return (
    <>
      <PageHeader title="Attendance" description="Drop-off and pick-up times for the last two weeks." />
      <ScaffoldNotice
        track="B"
        title="Parent attendance history"
        tasks={[
          "Implement GET /api/parent/attendance.",
          "Move the list into a client component that calls useApi('/api/parent/attendance').",
          "Show date, child name, formatTime(check_in_at) – formatTime(check_out_at), or 'Still at the centre'.",
        ]}
      />
    </>
  );
}
