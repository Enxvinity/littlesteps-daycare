/**
 * Author: Millie Julianne Padua
 * Date: December 5, 2026
 * File: src/app/portal/attendance/page.tsx
 *
 * Description:
 * This client component lists the signed-in parent's attendance records for the
 * last two weeks. Its input is the JSON array returned by GET
 * /api/parent/attendance, loaded with the useApi hook. Processing groups the
 * records by calendar day (the API already sends them newest first) and formats
 * each arrival and departure in Calgary time. A child who has been checked in
 * but not out yet is shown as still at the centre. The output is one card per
 * day listing each child's drop-off and pick-up times, or a friendly empty state
 * when there are no records.
 */

"use client";

import { Card, EmptyState } from "@/components/ui/Card";
import { Alert, LoadingBlock } from "@/components/ui/Feedback";
import { useApi } from "@/hooks/useApi";
import { formatDate, formatTime } from "@/lib/format";
import type { ParentAttendance } from "@/contracts/parent-api";

export function AttendanceList() {
  // ---- Load the last two weeks of records ----
  const { data, loading, error } = useApi<ParentAttendance[]>("/api/parent/attendance");

  if (loading) return <LoadingBlock label="Loading attendance" />;
  if (error) return <Alert tone="error">{error}</Alert>;
  if (!data || data.length === 0) {
    return <EmptyState title="No attendance yet" description="Drop-offs and pick-ups from the last two weeks will appear here." />;
  }

  // ---- Group the records by day ----
  // (the API already sends them newest first)
  const days: { date: string; records: ParentAttendance[] }[] = [];
  for (const record of data) {
    const lastDay = days[days.length - 1];
    if (lastDay && lastDay.date === record.attendance_date) {
      lastDay.records.push(record);
    } else {
      days.push({ date: record.attendance_date, records: [record] });
    }
  }

  // ---- One card per day ----
  return (
    <div className="flex flex-col gap-4">
      {days.map((day) => (
        <Card key={day.date}>
          <h2 className="mb-3 font-bold text-ink">{formatDate(day.date, "long")}</h2>
          <ul className="flex flex-col divide-y divide-line">
            {day.records.map((record) => (
              <li key={record.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span className="font-semibold text-ink">{record.childName}</span>
                <span className="text-ink-soft">
                  {record.check_out_at
                    ? `${formatTime(record.check_in_at)} - ${formatTime(record.check_out_at)}`
                    : `${formatTime(record.check_in_at)} - Still at the centre`}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
