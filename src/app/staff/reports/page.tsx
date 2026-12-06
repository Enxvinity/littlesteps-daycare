/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/staff/reports/page.tsx
 *
 * Description:
 * This client page is where educators write each child's daily report for
 * parents. Its inputs are the selected date, the enrolled-children roster from
 * GET /api/children, that day's existing reports from GET /api/staff/reports,
 * and the educator's form entries. Processing loads the roster and reports
 * in parallel (two independent hooks), marks which children already have a
 * report, opens the DailyReportForm pre-filled for editing or blank for a new
 * report, and sends POST, PUT, or DELETE requests before reloading. The output
 * is a checklist-style screen that makes it easy to finish every child's report
 * before pickup.
 */
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Card, CardTitle, PageHeader } from "@/components/ui/Card";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/FormControls";
import { DailyReportForm } from "@/app/staff/reports/DailyReportForm";
import { useApi } from "@/hooks/useApi";
import { calgaryToday, formatDate } from "@/lib/format";
import type { ChildListItem, ReportWithChild } from "@/types/api";

export default function ReportsPage() {
  // ---- Selected day + data ----
  const [date, setDate] = useState(calgaryToday());
  const children = useApi<ChildListItem[]>("/api/children");
  const reports = useApi<ReportWithChild[]>(`/api/staff/reports?date=${date}`);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const selectedChild = children.data?.find((child) => child.id === selectedChildId) ?? null;
  const existingReport = reports.data?.find((report) => report.child_id === selectedChildId) ?? null;
  const doneCount = children.data?.filter((child) => reports.data?.some((report) => report.child_id === child.id)).length ?? 0;

  function handleSaved(message: string) {
    setNotice(message);
    setSelectedChildId(null);
    reports.reload();
  }

  return (
    <>
      <PageHeader
        title="Daily reports"
        description={`${formatDate(date, "long")} · ${doneCount} of ${children.data?.length ?? 0} written`}
        actions={
          <label className="flex items-center gap-2 text-sm font-semibold">
            Day
            <Input type="date" value={date} max={calgaryToday()} onChange={(event) => { setDate(event.target.value); setSelectedChildId(null); }} className="w-auto" />
          </label>
        }
      />

      {notice && (
        <div className="mb-4">
          <Alert tone="success" onDismiss={() => setNotice(null)}>
            {notice}
          </Alert>
        </div>
      )}
      {(children.error || reports.error) && <Alert tone="error">{children.error ?? reports.error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* ---- Child checklist ---- */}
        <Card className="h-fit">
          <CardTitle>Children</CardTitle>
          {!children.data ? (
            <LoadingBlock />
          ) : (
            <ul className="-mx-2 space-y-1">
              {children.data.map((child) => {
                const name = `${child.first_name} ${child.last_name}`;
                const done = reports.data?.some((report) => report.child_id === child.id);
                return (
                  <li key={child.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedChildId(child.id)}
                      aria-current={selectedChildId === child.id ? "true" : undefined}
                      className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left ${selectedChildId === child.id ? "bg-mint-soft" : "hover:bg-mist"}`}
                    >
                      <Avatar name={name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{name}</span>
                        <span className="block text-xs text-ink-soft">{child.program_name}</span>
                      </span>
                      {done ? <Badge tone="mint">Done</Badge> : <Badge tone="outline">To do</Badge>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* ---- Report form ---- */}
        <div>
          {selectedChild ? (
            <DailyReportForm
              key={`${selectedChild.id}-${date}-${existingReport?.id ?? "new"}`}
              child={selectedChild}
              date={date}
              existing={existingReport}
              onSaved={handleSaved}
              onCancel={() => setSelectedChildId(null)}
            />
          ) : (
            <Card>
              <p className="font-semibold">Choose a child to write or edit their report.</p>
              <p className="mt-1 text-sm text-ink-soft">Parents see reports in their portal as soon as you save.</p>
              {reports.data && reports.data.length > 0 && (
                <ul className="mt-5 divide-y divide-line">
                  {reports.data.map((report) => (
                    <li key={report.id} className="flex items-center justify-between gap-3 py-3">
                      <span>
                        <span className="font-semibold">
                          {report.child?.first_name} {report.child?.last_name}
                        </span>
                        <span className="text-sm text-ink-soft"> · {report.mood} · by {report.author_name ?? "staff"}</span>
                      </span>
                      <Button size="sm" variant="ghost" onClick={() => setSelectedChildId(report.child_id)}>
                        Edit
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
