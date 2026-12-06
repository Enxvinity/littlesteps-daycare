/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/staff/announcements/page.tsx
 *
 * Description:
 * This client page lets educators and the owner post centre-wide announcements
 * that every enrolled family sees in the parent portal. Its inputs are the
 * existing announcements from GET /api/announcements and the staff member's
 * title, message, and "pin to top" choice. Processing reuses one form for
 * creating (POST) and editing (PUT), lets staff pin or unpin and delete (DELETE)
 * posts, shows validation messages from the API, and reloads the list after
 * every change so pinned posts always sit first. The output is the centre's
 * current notice board, written from the staff side.
 */
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, EmptyState, PageHeader } from "@/components/ui/Card";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { Checkbox, Field, Input, Textarea, firstError } from "@/components/ui/FormControls";
import { useApi } from "@/hooks/useApi";
import { ApiClientError, apiRequest, errorMessage } from "@/lib/api-client";
import { formatDateTime } from "@/lib/format";
import type { AnnouncementWithAuthor } from "@/types/api";

type FormState = { title: string; body: string; isPinned: boolean };
const EMPTY: FormState = { title: "", body: "", isPinned: false };

export default function StaffAnnouncementsPage() {
  const { data, error, loading, reload } = useApi<AnnouncementWithAuthor[]>("/api/announcements");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>();
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  function startEdit(item: AnnouncementWithAuthor) {
    setEditingId(item.id);
    setForm({ title: item.title, body: item.body, isPinned: item.is_pinned });
    setFieldErrors(undefined);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY);
    setFieldErrors(undefined);
  }

  // ---- Create or update ----
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      if (editingId) await apiRequest(`/api/announcements/${editingId}`, "PUT", form);
      else await apiRequest("/api/announcements", "POST", form);
      setFeedback({ tone: "success", text: editingId ? "Announcement updated." : "Announcement posted. Families can see it now." });
      resetForm();
      reload();
    } catch (caught) {
      if (caught instanceof ApiClientError) setFieldErrors(caught.fieldErrors);
      setFeedback({ tone: "error", text: errorMessage(caught) });
    } finally {
      setSaving(false);
    }
  }

  async function run(action: () => Promise<unknown>, text: string) {
    setFeedback(null);
    try {
      await action();
      setFeedback({ tone: "success", text });
      reload();
    } catch (caught) {
      setFeedback({ tone: "error", text: errorMessage(caught) });
    }
  }

  return (
    <>
      <PageHeader title="Announcements" description="Share closures, reminders, and events with every enrolled family." />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        {/* ---- Compose ---- */}
        <Card className="h-fit">
          <CardTitle>{editingId ? "Edit announcement" : "New announcement"}</CardTitle>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {feedback && (
              <Alert tone={feedback.tone} onDismiss={() => setFeedback(null)}>
                {feedback.text}
              </Alert>
            )}
            <Field label="Title" error={firstError(fieldErrors, "title")} required>
              {({ id, invalid }) => <Input id={id} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} invalid={invalid} />}
            </Field>
            <Field label="Message" error={firstError(fieldErrors, "body")} required>
              {({ id, invalid }) => <Textarea id={id} rows={6} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} invalid={invalid} />}
            </Field>
            <Checkbox label="Pin to the top" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} />
            <div className="flex gap-2">
              <Button type="submit" loading={saving} disabled={!form.title || !form.body}>
                {editingId ? "Save changes" : "Post announcement"}
              </Button>
              {editingId && (
                <Button type="button" variant="secondary" onClick={resetForm}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Card>

        {/* ---- List ---- */}
        <div className="space-y-3">
          {error && <Alert tone="error">{error}</Alert>}
          {loading && !data && <LoadingBlock />}
          {data && data.length === 0 && <EmptyState title="No announcements yet" />}
          {data?.map((item) => (
            <Card key={item.id} as="article">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-lg font-bold">
                  {item.title} {item.is_pinned && <Badge tone="mint">Pinned</Badge>}
                </h2>
                <span className="text-xs text-ink-soft">
                  {formatDateTime(item.published_at)} · {item.author_name ?? "LittleSteps"}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-line text-ink-soft">{item.body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="ghost" onClick={() => startEdit(item)}>
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    run(
                      () => apiRequest(`/api/announcements/${item.id}`, "PUT", { title: item.title, body: item.body, isPinned: !item.is_pinned }),
                      item.is_pinned ? "Unpinned." : "Pinned to the top.",
                    )
                  }
                >
                  {item.is_pinned ? "Unpin" : "Pin"}
                </Button>
                <ConfirmButton label="Delete" onConfirm={() => run(() => apiRequest(`/api/announcements/${item.id}`, "DELETE"), "Announcement deleted.")} />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
