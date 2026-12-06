/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/admin/applications/page.tsx
 *
 * Description:
 * This client page is where the owner reviews online enrollment applications.
 * Its inputs are the status filter the owner selects (pending, waitlisted,
 * approved, declined, or all) and the application list returned by
 * GET /api/admin/applications for that filter. Processing shows each family's
 * child, birth date, program, preferred start date, guardian contact details,
 * and notes, and sends PATCH requests to approve or decline and DELETE requests
 * to clear old records, then reloads the list; after an approval it offers a
 * one-click link to create the parent's account with the new child pre-linked.
 * The output is an up-to-date review queue with clear success and error messages.
 */
"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, EmptyState, PageHeader } from "@/components/ui/Card";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { useApi } from "@/hooks/useApi";
import { apiRequest, errorMessage } from "@/lib/api-client";
import { formatAge, formatDate, formatDateTime } from "@/lib/format";
import type { ApplicationWithProgram } from "@/types/api";
import type { ApplicationStatus } from "@/types/database";

type Filter = ApplicationStatus | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "waitlisted", label: "Waitlisted" },
  { value: "approved", label: "Approved" },
  { value: "declined", label: "Declined" },
  { value: "all", label: "All" },
];

const STATUS_BADGE: Record<ApplicationStatus, "mint" | "coral" | "gray" | "outline"> = {
  pending: "coral",
  waitlisted: "outline",
  approved: "mint",
  declined: "gray",
};

export default function ApplicationsPage() {
  // ---- State ----
  const [filter, setFilter] = useState<Filter>("pending");
  const { data, error, loading, reload } = useApi<ApplicationWithProgram[]>(`/api/admin/applications?status=${filter}`);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string; accountLink?: string } | null>(null);

  // ---- Approve / decline ----
  async function decide(application: ApplicationWithProgram, action: "approve" | "decline") {
    setBusyId(application.id);
    setFeedback(null);
    try {
      const result = await apiRequest<{ status: string; childId: string | null }>(`/api/admin/applications/${application.id}`, "PATCH", { action });
      const childName = `${application.child_first_name} ${application.child_last_name}`;
      if (action === "approve" && result.childId) {
        const params = new URLSearchParams({ email: application.guardian_email, name: application.guardian_name, child: result.childId });
        setFeedback({ tone: "success", text: `${childName} is now enrolled in ${application.program?.name ?? "the program"}.`, accountLink: `/admin/accounts?${params}` });
      } else {
        setFeedback({ tone: "success", text: `The application for ${childName} was declined.` });
      }
      reload();
    } catch (caught) {
      setFeedback({ tone: "error", text: errorMessage(caught) });
    } finally {
      setBusyId(null);
    }
  }

  // ---- Delete a decided record ----
  async function remove(application: ApplicationWithProgram) {
    try {
      await apiRequest(`/api/admin/applications/${application.id}`, "DELETE");
      setFeedback({ tone: "success", text: "Application record deleted." });
      reload();
    } catch (caught) {
      setFeedback({ tone: "error", text: errorMessage(caught) });
    }
  }

  return (
    <>
      <PageHeader title="Enrollment applications" description="Approve a family to enroll their child, or decline. Full programs place new applications on the waitlist automatically." />

      {/* ---- Filter tabs ---- */}
      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Filter applications">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            role="tab"
            aria-selected={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${filter === option.value ? "bg-ink text-white" : "border border-line bg-white text-ink-soft hover:text-ink"}`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {feedback && (
          <Alert tone={feedback.tone} onDismiss={() => setFeedback(null)}>
            {feedback.text}
            {feedback.accountLink && (
              <div className="mt-2">
                <ButtonLink href={feedback.accountLink} size="sm">
                  Create the parent&apos;s account
                </ButtonLink>
              </div>
            )}
          </Alert>
        )}
        {error && <Alert tone="error">{error}</Alert>}
        {loading && !data && <LoadingBlock label="Loading applications" />}
        {data && data.length === 0 && <EmptyState title="Nothing here right now" description="New applications from the website will appear in this list." />}

        {/* ---- Application cards ---- */}
        {data?.map((application) => (
          <Card key={application.id} as="article">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">
                    {application.child_first_name} {application.child_last_name}
                  </h2>
                  <Badge tone={STATUS_BADGE[application.status]}>
                    {application.status === "waitlisted" && application.waitlist_position
                      ? `Waitlist #${application.waitlist_position}`
                      : application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                  </Badge>
                </div>
                <p className="text-sm text-ink-soft">
                  {application.program?.name ?? "Program removed"} · Age {formatAge(application.child_date_of_birth)} · Wants to start {formatDate(application.preferred_start_date)}
                </p>
                <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="inline font-semibold">Guardian: </dt>
                    <dd className="inline">{application.guardian_name}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Phone: </dt>
                    <dd className="inline">
                      <a className="underline decoration-line underline-offset-2" href={`tel:${application.guardian_phone}`}>
                        {application.guardian_phone}
                      </a>
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="inline font-semibold">Email: </dt>
                    <dd className="inline">
                      <a className="underline decoration-line underline-offset-2" href={`mailto:${application.guardian_email}`}>
                        {application.guardian_email}
                      </a>
                    </dd>
                  </div>
                </dl>
                {application.notes && <p className="rounded-xl bg-mist px-3 py-2 text-sm">“{application.notes}”</p>}
                <p className="text-xs text-ink-soft">Received {formatDateTime(application.created_at)}</p>
              </div>

              {/* ---- Actions ---- */}
              <div className="flex shrink-0 flex-wrap gap-2">
                {(application.status === "pending" || application.status === "waitlisted") && (
                  <>
                    <Button size="sm" loading={busyId === application.id} onClick={() => decide(application, "approve")}>
                      Approve
                    </Button>
                    <Button size="sm" variant="secondary" disabled={busyId === application.id} onClick={() => decide(application, "decline")}>
                      Decline
                    </Button>
                  </>
                )}
                {(application.status === "approved" || application.status === "declined") && (
                  <ConfirmButton label="Delete record" onConfirm={() => remove(application)} />
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
