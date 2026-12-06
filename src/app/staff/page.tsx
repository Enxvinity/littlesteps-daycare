/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/staff/page.tsx
 *
 * Description:
 * This client page is the attendance board educators use to check children in
 * and out each day. Its inputs are today's board from GET /api/staff/attendance
 * (every enrolled child with their attendance record and any absence or
 * early-pickup notice) and the educator's taps on each child. Processing shows
 * live totals, flags allergies and parent notices, sends POST to check in, PUT to
 * check out, and DELETE to undo a mistake, and refreshes the board every 30
 * seconds so several tablets stay in sync; because the database upserts on
 * (child, date), two educators tapping the same child at once is harmless. The
 * output is a fast, touch-friendly roll call with arrival and departure times.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Card, PageHeader, StatTile } from "@/components/ui/Card";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { useApi } from "@/hooks/useApi";
import { apiRequest, errorMessage } from "@/lib/api-client";
import { formatAge, formatClockTime, formatDate, formatTime } from "@/lib/format";
import type { AttendanceBoard, AttendanceBoardRow } from "@/types/api";

type Filter = "all" | "expected" | "here" | "gone";
const REFRESH_MS = 30_000;

function statusOf(row: AttendanceBoardRow): "expected" | "here" | "gone" {
  if (row.attendance?.check_out_at) return "gone";
  if (row.attendance?.check_in_at) return "here";
  return "expected";
}

export default function AttendancePage() {
  const { data, error, loading, reload } = useApi<AttendanceBoard>("/api/staff/attendance");
  const [busyChild, setBusyChild] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  // ---- Keep several tablets in sync ----
  useEffect(() => {
    const timer = window.setInterval(reload, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [reload]);

  // ---- Totals ----
  const totals = useMemo(() => {
    const rows = data?.rows ?? [];
    return {
      here: rows.filter((row) => statusOf(row) === "here").length,
      gone: rows.filter((row) => statusOf(row) === "gone").length,
      expected: rows.filter((row) => statusOf(row) === "expected" && row.notice?.notice_type !== "absence").length,
      absent: rows.filter((row) => row.notice?.notice_type === "absence").length,
    };
  }, [data]);

  const visibleRows = (data?.rows ?? []).filter((row) => filter === "all" || statusOf(row) === filter);

  // ---- Check in / out / undo ----
  async function act(row: AttendanceBoardRow, method: "POST" | "PUT" | "DELETE") {
    setBusyChild(row.child.id);
    setActionError(null);
    try {
      if (method === "DELETE") {
        await apiRequest(`/api/staff/attendance?childId=${row.child.id}`, "DELETE");
      } else {
        await apiRequest("/api/staff/attendance", method, { childId: row.child.id });
      }
      reload();
    } catch (caught) {
      setActionError(errorMessage(caught));
    } finally {
      setBusyChild(null);
    }
  }

  return (
    <>
      <PageHeader title="Attendance" description={data ? formatDate(data.date, "long") : "Today"} actions={<Button size="sm" variant="secondary" onClick={reload}>Refresh</Button>} />

      {error && <Alert tone="error">{error}</Alert>}
      {actionError && (
        <div className="mb-4">
          <Alert tone="error" onDismiss={() => setActionError(null)}>
            {actionError}
          </Alert>
        </div>
      )}
      {loading && !data && <LoadingBlock label="Loading today's roster" />}

      {data && (
        <>
          {/* ---- Totals ---- */}
          <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatTile label="Here now" value={totals.here} tone="good" />
            <StatTile label="Still expected" value={totals.expected} />
            <StatTile label="Picked up" value={totals.gone} />
            <StatTile label="Reported absent" value={totals.absent} tone={totals.absent ? "alert" : "default"} />
          </div>

          {/* ---- Filter ---- */}
          <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Filter children">
            {(["all", "expected", "here", "gone"] as Filter[]).map((option) => (
              <button
                key={option}
                role="tab"
                aria-selected={filter === option}
                onClick={() => setFilter(option)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold ${filter === option ? "bg-ink text-white" : "border border-line bg-white text-ink-soft"}`}
              >
                {option === "all" ? "Everyone" : option === "expected" ? "Not in yet" : option === "here" ? "Here" : "Gone home"}
              </button>
            ))}
          </div>

          {/* ---- Roster ---- */}
          <Card className="p-0 sm:p-0">
            <ul className="divide-y divide-line">
              {visibleRows.map((row) => {
                const name = `${row.child.first_name} ${row.child.last_name}`;
                const status = statusOf(row);
                return (
                  <li key={row.child.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex items-start gap-3">
                      <Avatar name={name} size="lg" />
                      <div>
                        <p className="text-lg font-bold">{name}</p>
                        <p className="text-sm text-ink-soft">
                          {row.child.program_name} · {formatAge(row.child.date_of_birth)}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {row.child.allergies && <Badge tone="coral">Allergy: {row.child.allergies}</Badge>}
                          {row.notice?.notice_type === "absence" && <Badge tone="coral">Absent today{row.notice.reason ? ` · ${row.notice.reason}` : ""}</Badge>}
                          {row.notice?.notice_type === "early_pickup" && (
                            <Badge tone="coral">Early pickup {formatClockTime(row.notice.pickup_time)}{row.notice.reason ? ` · ${row.notice.reason}` : ""}</Badge>
                          )}
                          {status === "here" && <Badge tone="mint">In at {formatTime(row.attendance!.check_in_at)}</Badge>}
                          {status === "gone" && (
                            <Badge tone="gray">
                              {formatTime(row.attendance!.check_in_at)} – {formatTime(row.attendance!.check_out_at)}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-2">
                      {status === "expected" && (
                        <Button size="lg" loading={busyChild === row.child.id} onClick={() => act(row, "POST")}>
                          Check in
                        </Button>
                      )}
                      {status === "here" && (
                        <Button size="lg" variant="secondary" loading={busyChild === row.child.id} onClick={() => act(row, "PUT")}>
                          Check out
                        </Button>
                      )}
                      {status !== "expected" && <ConfirmButton label="Undo" size="md" onConfirm={() => act(row, "DELETE")} />}
                    </div>
                  </li>
                );
              })}
              {visibleRows.length === 0 && <li className="px-6 py-8 text-center text-ink-soft">No children in this view.</li>}
            </ul>
          </Card>
        </>
      )}
    </>
  );
}
