/**
 * Author: Millie Julianne Padua
 * Date: December 5, 2026
 * File: src/app/portal/attendance/page.tsx
 *
 * Description:
 * This page shows the signed-in parent when each of their children arrived and
 * left over the last two weeks. Its input is a visit from a parent; the portal
 * layout has already confirmed the parent role. Processing sets the browser tab
 * title and the page heading. It then renders the AttendanceList client
 * component, which loads the records from GET /api/parent/attendance. The output
 * is a simple, readable attendance log the family can check from their phone.
 */
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { AttendanceList } from "./AttendanceList";

export const metadata: Metadata = { title: "Attendance" };

export default function ParentAttendancePage() {
  return (
    <>
      <PageHeader title="Attendance" description="Drop-off and pick-up times for the last two weeks." />
      <AttendanceList />
    </>
  );
}

