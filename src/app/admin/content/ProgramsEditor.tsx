/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/admin/content/ProgramsEditor.tsx
 *
 * Description:
 * This client component lets the owner add, edit, hide, and delete programs.
 * Its inputs are the program list from GET /api/admin/programs and the owner's
 * edits in the form: name, URL slug, age range, schedule, monthly fee in
 * dollars, capacity, staff ratio, description, included items (one per line),
 * display order, and whether the program is shown publicly. Processing keeps a
 * single form in React state, fills it when the owner picks a program to edit,
 * sends POST for new programs or PUT for existing ones, shows field-level
 * validation errors from the API, and sends DELETE (which the database blocks if
 * children are still enrolled). The output is the updated program catalogue that
 * drives the Programs & Fees page, capacity checks, and the waitlist.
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
import { formatCurrency } from "@/lib/format";
import type { ProgramRow } from "@/types/database";

type FormState = {
  slug: string;
  name: string;
  ageRange: string;
  schedule: string;
  monthlyFee: string;
  capacity: string;
  ratio: string;
  description: string;
  includes: string;
  sortOrder: string;
  isActive: boolean;
};

const EMPTY: FormState = {
  slug: "",
  name: "",
  ageRange: "",
  schedule: "",
  monthlyFee: "",
  capacity: "",
  ratio: "",
  description: "",
  includes: "",
  sortOrder: "0",
  isActive: true,
};

function toForm(program: ProgramRow): FormState {
  return {
    slug: program.slug,
    name: program.name,
    ageRange: program.age_range,
    schedule: program.schedule,
    monthlyFee: (program.monthly_fee_cents / 100).toFixed(2),
    capacity: String(program.capacity),
    ratio: program.ratio ?? "",
    description: program.description,
    includes: program.includes.join("\n"),
    sortOrder: String(program.sort_order),
    isActive: program.is_active,
  };
}

export function ProgramsEditor() {
  const { data, error, loading, reload } = useApi<ProgramRow[]>("/api/admin/programs");
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>();
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const update = (key: keyof FormState, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }));

  function startEdit(program: ProgramRow | null) {
    setEditingId(program ? program.id : "new");
    setForm(program ? toForm(program) : EMPTY);
    setFieldErrors(undefined);
    setFeedback(null);
  }

  // ---- Save (POST or PUT) ----
  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFieldErrors(undefined);
    const body = {
      slug: form.slug.trim(),
      name: form.name,
      ageRange: form.ageRange,
      schedule: form.schedule,
      monthlyFee: Number(form.monthlyFee),
      capacity: Number(form.capacity),
      ratio: form.ratio || null,
      description: form.description,
      includes: form.includes.split("\n").map((line) => line.trim()).filter(Boolean),
      sortOrder: Number(form.sortOrder) || 0,
      isActive: form.isActive,
    };
    try {
      if (editingId === "new") {
        await apiRequest("/api/admin/programs", "POST", body);
      } else {
        await apiRequest(`/api/admin/programs/${editingId}`, "PUT", body);
      }
      setFeedback({ tone: "success", text: `${form.name} saved.` });
      setEditingId(null);
      reload();
    } catch (caught) {
      if (caught instanceof ApiClientError) setFieldErrors(caught.fieldErrors);
      setFeedback({ tone: "error", text: errorMessage(caught) });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(program: ProgramRow) {
    try {
      await apiRequest(`/api/admin/programs/${program.id}`, "DELETE");
      setFeedback({ tone: "success", text: `${program.name} deleted.` });
      setEditingId(null);
      reload();
    } catch (caught) {
      setFeedback({ tone: "error", text: errorMessage(caught) });
    }
  }

  return (
    <Card>
      <CardTitle action={<Button size="sm" variant="secondary" onClick={() => startEdit(null)}>Add program</Button>}>Programs & fees</CardTitle>

      {feedback && (
        <div className="mb-4">
          <Alert tone={feedback.tone} onDismiss={() => setFeedback(null)}>
            {feedback.text}
          </Alert>
        </div>
      )}
      {error && <Alert tone="error">{error}</Alert>}
      {loading && !data && <LoadingBlock />}

      {/* ---- Program list ---- */}
      {data && (
        <ul className="divide-y divide-line">
          {data.map((program) => (
            <li key={program.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0">
              <div>
                <p className="font-semibold">
                  {program.name} {!program.is_active && <Badge tone="gray">Hidden</Badge>}
                </p>
                <p className="text-sm text-ink-soft">
                  {program.age_range} · {formatCurrency(program.monthly_fee_cents)}/month · capacity {program.capacity}
                </p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => startEdit(program)}>
                Edit
              </Button>
            </li>
          ))}
        </ul>
      )}

      {/* ---- Edit form ---- */}
      {editingId && (
        <form onSubmit={handleSave} className="mt-5 grid gap-4 rounded-2xl border border-line bg-mist p-4 sm:grid-cols-2 sm:p-5" noValidate>
          <h3 className="font-bold sm:col-span-2">{editingId === "new" ? "New program" : `Edit ${form.name}`}</h3>
          <Field label="Program name" error={firstError(fieldErrors, "name")} required>
            {({ id, invalid }) => <Input id={id} value={form.name} onChange={(e) => update("name", e.target.value)} invalid={invalid} />}
          </Field>
          <Field label="URL slug" hint="e.g. toddler" error={firstError(fieldErrors, "slug")} required>
            {({ id, invalid, describedBy }) => <Input id={id} value={form.slug} onChange={(e) => update("slug", e.target.value)} invalid={invalid} aria-describedby={describedBy} />}
          </Field>
          <Field label="Age range" error={firstError(fieldErrors, "ageRange")} required>
            {({ id, invalid }) => <Input id={id} value={form.ageRange} onChange={(e) => update("ageRange", e.target.value)} invalid={invalid} />}
          </Field>
          <Field label="Schedule / hours" error={firstError(fieldErrors, "schedule")} required>
            {({ id, invalid }) => <Input id={id} value={form.schedule} onChange={(e) => update("schedule", e.target.value)} invalid={invalid} />}
          </Field>
          <Field label="Monthly fee (CAD)" error={firstError(fieldErrors, "monthlyFee")} required>
            {({ id, invalid }) => <Input id={id} type="number" min="0" step="0.01" inputMode="decimal" value={form.monthlyFee} onChange={(e) => update("monthlyFee", e.target.value)} invalid={invalid} />}
          </Field>
          <Field label="Capacity (spaces)" error={firstError(fieldErrors, "capacity")} required>
            {({ id, invalid }) => <Input id={id} type="number" min="1" step="1" inputMode="numeric" value={form.capacity} onChange={(e) => update("capacity", e.target.value)} invalid={invalid} />}
          </Field>
          <Field label="Educator ratio" error={firstError(fieldErrors, "ratio")}>
            {({ id, invalid }) => <Input id={id} value={form.ratio} onChange={(e) => update("ratio", e.target.value)} invalid={invalid} />}
          </Field>
          <Field label="Display order" error={firstError(fieldErrors, "sortOrder")}>
            {({ id, invalid }) => <Input id={id} type="number" min="0" value={form.sortOrder} onChange={(e) => update("sortOrder", e.target.value)} invalid={invalid} />}
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description" error={firstError(fieldErrors, "description")}>
              {({ id, invalid }) => <Textarea id={id} value={form.description} onChange={(e) => update("description", e.target.value)} invalid={invalid} rows={3} />}
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="What's included" hint="One item per line." error={firstError(fieldErrors, "includes")}>
              {({ id, invalid, describedBy }) => <Textarea id={id} value={form.includes} onChange={(e) => update("includes", e.target.value)} invalid={invalid} aria-describedby={describedBy} rows={4} />}
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Checkbox label="Show this program on the website and accept applications" checked={form.isActive} onChange={(e) => update("isActive", e.target.checked)} />
          </div>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Button type="submit" loading={saving}>
              Save program
            </Button>
            <Button type="button" variant="secondary" onClick={() => setEditingId(null)}>
              Cancel
            </Button>
            {editingId !== "new" && data && (
              <span className="ml-auto">
                <ConfirmButton label="Delete program" size="md" onConfirm={() => handleDelete(data.find((p) => p.id === editingId)!)} />
              </span>
            )}
          </div>
        </form>
      )}
    </Card>
  );
}
