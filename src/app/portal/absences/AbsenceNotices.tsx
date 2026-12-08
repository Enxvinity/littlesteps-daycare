/**
 * Author: Millie Julianne Padua
 * Date: December 5, 2026
 * File: src/app/portal/absences/AbsenceNotices.tsx
 *
 * Description:
 * This client component combines the absence form with the list of notices the
 * parent has already sent. Its inputs are the notices returned by GET
 * /api/parent/absences and the parent's taps on Cancel. Processing reloads the
 * list whenever the form sends a new notice, shows a "Seen by staff" badge once
 * an educator acknowledges a notice, and only offers Cancel for notices dated
 * today or later that nobody has seen yet. Cancelling sends DELETE
 * /api/parent/absences/[id] and shows an error message if the server refuses.
 * The output is one screen where a parent can report, check, and undo absence
 * and early-pickup notices.
 */

"use client";

import { useState } from "react";
import { Card, CardTitle, EmptyState } from "@/components/ui/Card";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { useApi } from "@/hooks/useApi";
import { apiRequest, errorMessage } from "@/lib/api-client";
import { calgaryToday, formatClockTime, formatDate } from "@/lib/format";
import type { ParentAbsence } from "@/contracts/parent-api";
import { AbsenceForm } from "@/app/portal/absences/AbsenceForm";

export function AbsenceNotices() {
  // ---- Load this parent's notices ----
  const { data: notices, loading, error, reload } = useApi<ParentAbsence[]>("/api/parent/absences");
  const [cancelError, setCancelError] = useState<string | null>(null);
  const today = calgaryToday();

  // ---- Cancel a future notice nobody has seen yet ----
  async function cancelNotice(id: string) {
    setCancelError(null);
    try {
      await apiRequest(`/api/parent/absences/${id}`, "DELETE");
      reload();
    } catch (caught) {
      setCancelError(errorMessage(caught));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* The form reloads the list after a new notice is sent */}
      <AbsenceForm onSubmitted={reload} />

      <Card>
        <CardTitle>Your notices</CardTitle>

        {loading && <LoadingBlock label="Loading notices" />}
        {error && <Alert tone="error">{error}</Alert>}
        {cancelError && (
          <div className="mb-3">
            <Alert tone="error" onDismiss={() => setCancelError(null)}>
              {cancelError}
            </Alert>
          </div>
        )}

        {!loading && !error && notices?.length === 0 && (
          <EmptyState title="No notices yet" description="Notices you send will appear here." />
        )}

        {/* ---- Notice list ---- */}
        <ul className="flex flex-col divide-y divide-line">
          {notices?.map((notice) => {
            const seen = Boolean(notice.acknowledged_at);
            const canCancel = !seen && notice.notice_date >= today;

            return (
              <li key={notice.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold text-ink">
                    {notice.childName} ·{" "}
                    {notice.notice_type === "absence" ? "Absent" : `Early pickup at ${formatClockTime(notice.pickup_time)}`}
                  </p>
                  <p className="text-sm text-ink-soft">{formatDate(notice.notice_date)}</p>
                  {notice.reason && <p className="mt-1 text-sm text-ink-soft">{notice.reason}</p>}
                </div>

                <div className="flex items-center gap-2">
                  {seen && <Badge tone="mint">Seen by staff</Badge>}
                  {canCancel && <ConfirmButton label="Cancel" onConfirm={() => cancelNotice(notice.id)} />}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
