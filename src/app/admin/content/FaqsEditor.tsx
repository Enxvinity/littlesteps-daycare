/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/admin/content/FaqsEditor.tsx
 *
 * Description:
 * This client component lets the owner manage the frequently asked questions on
 * the Contact & FAQ page. Its inputs are the FAQ list from GET /api/admin/faqs
 * and the owner's entries for a question, answer, display order, and published
 * flag. Processing reuses one form for adding and editing, sends POST for a new
 * FAQ, PUT for an edited one, and DELETE to remove one, then reloads the list
 * and shows field-level validation messages returned by the API. The output is
 * an accurate FAQ list where hidden questions stay private until published. A
 * two-step delete button prevents an FAQ from being removed by a single
 * accidental tap.
 */
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { Checkbox, Field, Input, Textarea, firstError } from "@/components/ui/FormControls";
import { useApi } from "@/hooks/useApi";
import { ApiClientError, apiRequest, errorMessage } from "@/lib/api-client";
import type { FaqRow } from "@/types/database";

type FormState = { question: string; answer: string; sortOrder: string; isPublished: boolean };
const EMPTY: FormState = { question: "", answer: "", sortOrder: "0", isPublished: true };

export function FaqsEditor() {
  const { data, error, loading, reload } = useApi<FaqRow[]>("/api/admin/faqs");
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>();
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  function startEdit(faq: FaqRow | null) {
    setEditingId(faq ? faq.id : "new");
    setForm(faq ? { question: faq.question, answer: faq.answer, sortOrder: String(faq.sort_order), isPublished: faq.is_published } : { ...EMPTY, sortOrder: String((data?.length ?? 0) + 1) });
    setFieldErrors(undefined);
  }

  // ---- Save ----
  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    const body = { question: form.question, answer: form.answer, sortOrder: Number(form.sortOrder) || 0, isPublished: form.isPublished };
    try {
      if (editingId === "new") await apiRequest("/api/admin/faqs", "POST", body);
      else await apiRequest(`/api/admin/faqs/${editingId}`, "PUT", body);
      setFeedback({ tone: "success", text: "FAQ saved." });
      setEditingId(null);
      reload();
    } catch (caught) {
      if (caught instanceof ApiClientError) setFieldErrors(caught.fieldErrors);
      setFeedback({ tone: "error", text: errorMessage(caught) });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiRequest(`/api/admin/faqs/${id}`, "DELETE");
      setFeedback({ tone: "success", text: "FAQ deleted." });
      if (editingId === id) setEditingId(null);
      reload();
    } catch (caught) {
      setFeedback({ tone: "error", text: errorMessage(caught) });
    }
  }

  return (
    <Card>
      <CardTitle action={<Button size="sm" variant="secondary" onClick={() => startEdit(null)}>Add FAQ</Button>}>Frequently asked questions</CardTitle>

      {feedback && (
        <div className="mb-4">
          <Alert tone={feedback.tone} onDismiss={() => setFeedback(null)}>
            {feedback.text}
          </Alert>
        </div>
      )}
      {error && <Alert tone="error">{error}</Alert>}
      {loading && !data && <LoadingBlock />}

      {editingId && (
        <form onSubmit={handleSave} className="mb-5 grid gap-4 rounded-2xl border border-line bg-mist p-4 sm:p-5" noValidate>
          <Field label="Question" error={firstError(fieldErrors, "question")} required>
            {({ id, invalid }) => <Input id={id} value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} invalid={invalid} />}
          </Field>
          <Field label="Answer" error={firstError(fieldErrors, "answer")} required>
            {({ id, invalid }) => <Textarea id={id} rows={3} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} invalid={invalid} />}
          </Field>
          <div className="flex flex-wrap items-end gap-4">
            <div className="w-32">
              <Field label="Order">
                {({ id }) => <Input id={id} type="number" min="0" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} />}
              </Field>
            </div>
            <Checkbox label="Published" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
          </div>
          <div className="flex gap-2">
            <Button type="submit" loading={saving}>
              Save FAQ
            </Button>
            <Button type="button" variant="secondary" onClick={() => setEditingId(null)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {data && (
        <ul className="divide-y divide-line">
          {data.map((faq) => (
            <li key={faq.id} className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {faq.question} {!faq.is_published && <Badge tone="gray">Hidden</Badge>}
                </p>
                <p className="line-clamp-2 text-sm text-ink-soft">{faq.answer}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => startEdit(faq)}>
                  Edit
                </Button>
                <ConfirmButton label="Delete" onConfirm={() => handleDelete(faq.id)} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
