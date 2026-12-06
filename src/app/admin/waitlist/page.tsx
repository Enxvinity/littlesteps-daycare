/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/admin/waitlist/page.tsx
 *
 * Description:
 * This client page lets the owner manage the waitlist for each program. Its
 * input is the grouped waitlist returned by GET /api/admin/waitlist, plus the
 * owner's clicks on move-up, move-down, offer-a-spot, and remove buttons.
 * Processing sends PUT requests with the new position (the database function
 * renumbers everyone else atomically), PATCH requests that approve the family's
 * application when a spot opens, and DELETE requests that remove an entry, then
 * reloads the queue so every number shown matches the database exactly. The
 * output is a numbered queue per program with clear feedback after each change.
 */
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, EmptyState, PageHeader } from "@/components/ui/Card";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { useApi } from "@/hooks/useApi";
import { apiRequest, errorMessage } from "@/lib/api-client";
import { formatAge, formatDate } from "@/lib/format";
import type { WaitlistGroup } from "@/types/api";

export default function WaitlistPage() {
  const { data, error, loading, reload } = useApi<WaitlistGroup[]>("/api/admin/waitlist");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  // ---- Shared runner for every action ----
  async function run(entryId: string, action: () => Promise<unknown>, successText: string) {
    setBusyId(entryId);
    setFeedback(null);
    try {
      await action();
      setFeedback({ tone: "success", text: successText });
      reload();
    } catch (caught) {
      setFeedback({ tone: "error", text: errorMessage(caught) });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader title="Waitlist" description="Families are offered spots in order. Move someone up or down, offer a spot when one opens, or remove them from the list." />

      <div className="space-y-5">
        {feedback && (
          <Alert tone={feedback.tone} onDismiss={() => setFeedback(null)}>
            {feedback.text}
          </Alert>
        )}
        {error && <Alert tone="error">{error}</Alert>}
        {loading && !data && <LoadingBlock label="Loading waitlist" />}

        {data?.map((group) => (
          <Card key={group.program.id}>
            <CardTitle action={<Badge tone={group.entries.length ? "coral" : "gray"}>{group.entries.length} waiting</Badge>}>{group.program.name}</CardTitle>

            {group.entries.length === 0 ? (
              <EmptyState title="No one is waiting" description="When this program is full, new applications will appear here in order." />
            ) : (
              <ol className="divide-y divide-line">
                {group.entries.map((entry, index) => {
                  const app = entry.application;
                  const name = `${app.child_first_name} ${app.child_last_name}`;
                  return (
                    <li key={entry.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-start gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">{entry.position}</span>
                        <div>
                          <p className="font-semibold">{name}</p>
                          <p className="text-sm text-ink-soft">
                            Age {formatAge(app.child_date_of_birth)} · Start {formatDate(app.preferred_start_date)} · {app.guardian_name}, {app.guardian_phone}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          aria-label={`Move ${name} up`}
                          disabled={index === 0 || busyId !== null}
                          onClick={() => run(entry.id, () => apiRequest(`/api/admin/waitlist/${entry.id}`, "PUT", { position: entry.position - 1 }), `${name} moved up.`)}
                        >
                          ↑
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          aria-label={`Move ${name} down`}
                          disabled={index === group.entries.length - 1 || busyId !== null}
                          onClick={() => run(entry.id, () => apiRequest(`/api/admin/waitlist/${entry.id}`, "PUT", { position: entry.position + 1 }), `${name} moved down.`)}
                        >
                          ↓
                        </Button>
                        <Button
                          size="sm"
                          loading={busyId === entry.id}
                          disabled={busyId !== null}
                          onClick={() => run(entry.id, () => apiRequest(`/api/admin/applications/${app.id}`, "PATCH", { action: "approve" }), `${name} was offered a spot and is now enrolled.`)}
                        >
                          Offer spot
                        </Button>
                        <ConfirmButton
                          label="Remove"
                          disabled={busyId !== null}
                          onConfirm={() => run(entry.id, () => apiRequest(`/api/admin/waitlist/${entry.id}`, "DELETE"), `${name} was removed from the waitlist.`)}
                        />
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
