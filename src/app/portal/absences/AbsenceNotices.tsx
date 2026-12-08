/**
 * Author: Millie Julianne Padua
 * Date: December 5, 2026
 * File: src/app/portal/absences/AbsenceNotices.tsx
 *
 * Description:
 * This client component will show the absence form and, below it, the parent's notices with
 * a "Seen by staff" badge and a Cancel button for future, unseen ones.
 */

"use client"

import { Card, CardTitle, EmptyState } from "@/components/ui/Card";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { useApi } from "@/hooks/useApi";
import { apiRequest } from "@/lib/api-client";
import { calgaryToday, formatClockTime, formatDate } from "@/lib/format";
import type { ParentAbsence } from "@/contracts/parent-api";
import { AbsenceForm } from "@/app/portal/absences/AbsenceForm";

export function AbsenceNotices() {
    const { data: notices, loading, error, reload } = useApi<ParentAbsence[]>("/api/parent/absences");
    const today = calgaryToday();

    async function cancelNotice(id: string) {
        await apiRequest(`/api/parent/absences/${id}`, "DELETE");
        reload();
    }

    return(
        <div className="flex flex-col gap-6">
            {/* The form reloads the list after a new notice is sent */}
            <AbsenceForm onSubmitted={reload} />

            <Card>
                <CardTitle>Your notices</CardTitle>

                {loading && <LoadingBlock label="Loading notices" />}
                {error && <Alert tone="error">{error}</Alert>}

                {!loading && !error && notices?.length === 0 && (
                    <EmptyState title="No notices yet" description="Notices you send will appear here." />
                )}

                <ul className="flex flex-col divide-y divide-line">
                    {notices?.map((notice) => {
                        const seen = Boolean(notice.acknowledged_at);
                        const canCancel = !seen && notice.notice_date >= today;

                        return (
                            <li key={notice.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                                <div>
                                    <p className="font-semibold text-ink">
                                        {notice.childName} ·{" "}
                                        {notice.notice_type === "absence"
                                        ? "Absent"
                                        : `Early pickup at ${formatClockTime(notice.pickup_time)}`                                      }
                                    </p>
                                    <p className="text-sm text-ink-soft">
                                        {formatDate(notice.notice_date)}
                                    </p>
                                    {notice.reason && <p className="mt-1 text-sm text-ink-soft">{notice.reason}</p>}
                                </div>

                                <div className="flex items-center gap-2">
                                    {seen && <Badge tone="mint">Seen by staff</Badge>}
                                    {canCancel && (
                                        <ConfirmButton label="Cancel" onConfirm={() => cancelNotice(notice.id)} />
                                    )}
                                </div>
                            </li>
                        );

                    })}
                </ul>
            </Card>
        </div>
    );
}