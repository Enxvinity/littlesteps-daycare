/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/staff/absences/page.tsx
 *
 * Description:
 * This client page shows staff every upcoming absence and early-pickup notice
 * submitted by parents from the parent portal. Its inputs are the notices from
 * GET /api/staff/absences (today onward, with child and parent names) and the
 * educator's clicks on "Mark as seen". Processing groups notices by date with
 * today first, highlights ones nobody has acknowledged yet, and sends a PATCH
 * request to acknowledge or un-acknowledge each notice before reloading; once a
 * notice is acknowledged the parent can no longer cancel it. The output is a
 * clear list that tells the team who is away or leaving early each day.
 */
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, EmptyState, PageHeader } from "@/components/ui/Card";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { useApi } from "@/hooks/useApi";
import { apiRequest, errorMessage } from "@/lib/api-client";
import { calgaryToday, formatClockTime, formatDate } from "@/lib/format";
import type { AbsenceWithChild } from "@/types/api";

export default function AbsencesPage() {
  const { data, error, loading, reload } = useApi<AbsenceWithChild[]>("/api/staff/absences");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const today = calgaryToday();

  // ---- Group by date ----
  const groups = (data ?? []).reduce<Record<string, AbsenceWithChild[]>>((acc, notice) => {
    (acc[notice.notice_date] ??= []).push(notice);
    return acc;
  }, {});

  async function toggle(notice: AbsenceWithChild) {
    setBusyId(notice.id);
    setActionError(null);
    try {
      await apiRequest(`/api/staff/absences/${notice.id}`, "PATCH", { acknowledged: !notice.acknowledged });
      reload();
    } catch (caught) {
      setActionError(errorMessage(caught));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader title="Absence notices" description="Sent by parents from their phones. Mark each one as seen so families know the team has it." />

      <div className="space-y-5">
        {actionError && <Alert tone="error">{actionError}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
        {loading && !data && <LoadingBlock />}
        {data && data.length === 0 && <EmptyState title="No upcoming notices" description="When a parent reports an absence or early pickup, it will show up here." />}

        {Object.entries(groups).map(([day, notices]) => (
          <section key={day}>
            <h2 className="mb-2 text-sm font-bold text-ink-soft">{day === today ? `Today · ${formatDate(day)}` : formatDate(day, "long")}</h2>
            <div className="space-y-2">
              {notices.map((notice) => (
                <Card key={notice.id} className={notice.acknowledged ? "" : "border-l-4 border-l-coral"}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">
                        {notice.child?.first_name} {notice.child?.last_name}{" "}
                        {notice.notice_type === "absence" ? <Badge tone="coral">Absent</Badge> : <Badge tone="coral">Early pickup {formatClockTime(notice.pickup_time)}</Badge>}
                        {notice.acknowledged && <> <Badge tone="mint">Seen</Badge></>}
                      </p>
                      <p className="text-sm text-ink-soft">
                        {notice.reason ? `“${notice.reason}” · ` : ""}from {notice.parent_name ?? "parent"}
                      </p>
                    </div>
                    <Button size="sm" variant={notice.acknowledged ? "secondary" : "primary"} loading={busyId === notice.id} onClick={() => toggle(notice)}>
                      {notice.acknowledged ? "Mark as not seen" : "Mark as seen"}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
