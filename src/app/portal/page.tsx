/**
 * Author: Millie Julianne Padua
 * Date: December 5, 2026
 * File: src/app/portal/page.tsx
 *
 * Description:
 * This client page is the parent portal's home: a feed of daily reports for the
 * signed-in parent's children. Its inputs are the parent's linked children from
 * GET /api/parent/children and the selected child's recent reports from GET
 * /api/parent/reports, both loaded with the useApi hook. Processing defaults to
 * the first child, lets the parent switch children with one tap, and waits to
 * request reports until it knows which child is selected. Each day's report is
 * shown as a card with meals and what they ate, nap length, mood, activities,
 * toileting notes, any incident highlighted in coral at the top, and the
 * educator's personal note. The output is a phone-first view that answers "how
 * was my child's day?" at pickup.
 */
"use client";

import { useState } from "react";
import { Card, EmptyState, PageHeader } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Alert, LoadingBlock } from "@/components/ui/Feedback";
import { useApi } from "@/hooks/useApi";
import { formatDate } from "@/lib/format";
import type { ParentChild, ParentReport } from "@/contracts/parent-api";

// ---- Helper: shows a value whether it is text, a list, or empty ----
function show(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "—";
  return String(value);
}

export default function ParentHomePage() {
  // ---- Load the parent's children ----
  const { data: children, loading: loadingChildren, error: childrenError } =
    useApi<ParentChild[]>("/api/parent/children");

  // ---- Which child is selected (defaults to the first one) ----
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const childId = selectedId ?? children?.[0]?.id ?? null;

  // ---- Load reports for the selected child (waits until we know the child) ----
  const { data: reports, loading: loadingReports, error: reportsError } = useApi<ParentReport[]>(
    childId ? `/api/parent/reports?childId=${childId}` : null
  );

  return (
    <>
      <PageHeader title="My children" description="Daily reports from your child's educators appear here." />

      {loadingChildren && <LoadingBlock label="Loading your children" />}
      {childrenError && <Alert tone="error">{childrenError}</Alert>}

      {/* ---- Child switcher: one button per child ---- */}
      {children && children.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {children.map((child) => {
            const active = child.id === childId;
            return (
              <button
                key={child.id}
                type="button"
                onClick={() => setSelectedId(child.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-lg border py-1 pl-1 pr-4 font-semibold text-ink ${
                  active ? "border-ink bg-mint-soft" : "border-line bg-white"
                }`}
              >
                <Avatar name={`${child.firstName} ${child.lastName}`} size="sm" />
                {child.firstName}
              </button>
            );
          })}
        </div>
      )}

      {children && children.length === 0 && (
        <EmptyState title="No children linked yet" description="Please contact the centre." />
      )}

      {/* ---- Report feed ---- */}
      {loadingReports && <LoadingBlock label="Loading reports" />}
      {reportsError && <Alert tone="error">{reportsError}</Alert>}

      {reports && reports.length === 0 && (
        <EmptyState title="No reports yet" description="Your child's daily reports will appear here after pickup." />
      )}

      <div className="flex flex-col gap-4">
        {reports?.map((report) => (
          <Card key={report.id} as="article">
            {/* Incident goes at the top in coral */}
            {report.had_incident && (
              <div className="mb-4">
                <Alert tone="error">
                  <strong>Incident:</strong> {show(report.incident_details)}
                </Alert>
              </div>
            )}

            <h2 className="mb-3 text-lg font-bold text-ink">{formatDate(report.report_date, "long")}</h2>

            <dl className="grid gap-3 text-[15px] sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-ink">Meals</dt>
                <dd className="text-ink-soft">
                  {show(report.meals_eaten)}
                  {report.meal_notes && `. ${report.meal_notes}`}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Nap</dt>
                <dd className="text-ink-soft">
                  {report.nap_hours != null ? `${report.nap_hours} h` : "—"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Mood</dt>
                <dd className="text-ink-soft">{report.mood.charAt(0).toUpperCase() + report.mood.slice(1)}</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Activities</dt>
                <dd className="text-ink-soft">{show(report.activities)}</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Toileting</dt>
                <dd className="text-ink-soft">{show(report.toileting_notes)}</dd>
              </div>
            </dl>

            {report.educator_note && (
              <div className="mt-4 rounded-xl bg-mist px-4 py-3">
                <p className="text-sm font-semibold text-ink">
                  Note from {report.authorName ?? "your educator"}
                </p>
                <p className="mt-1 whitespace-pre-line text-ink">{report.educator_note}</p>
              </div>
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
