/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/admin/content/SettingsEditor.tsx
 *
 * Description:
 * This client component lets the owner edit the centre's contact information.
 * Its inputs are the current settings from GET /api/admin/settings and the
 * owner's changes to the centre name, phone, email, address, city, province,
 * postal code, opening hours, and licensing note. Processing shows the loaded
 * settings until the owner starts typing, then keeps their draft in state, sends the full form with a PUT request
 * on save, and shows either a success message or the API's field-level errors.
 * The output is updated contact details that the public footer and Contact page
 * display to every visitor.
 */
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Alert, LoadingBlock } from "@/components/ui/Feedback";
import { Field, Input, Textarea, firstError } from "@/components/ui/FormControls";
import { useApi } from "@/hooks/useApi";
import { ApiClientError, apiRequest, errorMessage } from "@/lib/api-client";
import type { SiteSettingsRow } from "@/types/database";

type FormState = {
  centerName: string;
  phone: string;
  email: string;
  addressLine: string;
  city: string;
  province: string;
  postalCode: string;
  hours: string;
  licenceNote: string;
};

function toForm(row: SiteSettingsRow): FormState {
  return {
    centerName: row.center_name,
    phone: row.phone,
    email: row.email,
    addressLine: row.address_line,
    city: row.city,
    province: row.province,
    postalCode: row.postal_code,
    hours: row.hours,
    licenceNote: row.licence_note,
  };
}

const FIELDS: { key: keyof FormState; label: string; wide?: boolean; multiline?: boolean }[] = [
  { key: "centerName", label: "Centre name", wide: true },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "addressLine", label: "Street address", wide: true },
  { key: "city", label: "City" },
  { key: "province", label: "Province" },
  { key: "postalCode", label: "Postal code" },
  { key: "hours", label: "Opening hours", wide: true, multiline: true },
  { key: "licenceNote", label: "Licensing note", wide: true, multiline: true },
];

export function SettingsEditor() {
  const { data, error, loading } = useApi<SiteSettingsRow>("/api/admin/settings");
  const [draft, setDraft] = useState<FormState | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>();
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  // ---- The form shows the owner's draft, or the loaded settings until they type ----
  const form = draft ?? (data ? toForm(data) : null);
  const setForm = (next: FormState) => setDraft(next);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    setFieldErrors(undefined);
    try {
      const saved = await apiRequest<SiteSettingsRow>("/api/admin/settings", "PUT", form);
      setForm(toForm(saved));
      setFeedback({ tone: "success", text: "Contact details saved. The public website shows the new details within about a minute." });
    } catch (caught) {
      if (caught instanceof ApiClientError) setFieldErrors(caught.fieldErrors);
      setFeedback({ tone: "error", text: errorMessage(caught) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardTitle>Centre contact details</CardTitle>
      {error && <Alert tone="error">{error}</Alert>}
      {loading && !form && <LoadingBlock />}

      {form && (
        <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2" noValidate>
          {feedback && (
            <div className="sm:col-span-2">
              <Alert tone={feedback.tone} onDismiss={() => setFeedback(null)}>
                {feedback.text}
              </Alert>
            </div>
          )}
          {FIELDS.map((field) => (
            <div key={field.key} className={field.wide ? "sm:col-span-2" : ""}>
              <Field label={field.label} error={firstError(fieldErrors, field.key)} required>
                {({ id, invalid }) =>
                  field.multiline ? (
                    <Textarea id={id} rows={2} value={form[field.key]} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} invalid={invalid} />
                  ) : (
                    <Input id={id} value={form[field.key]} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} invalid={invalid} />
                  )
                }
              </Field>
            </div>
          ))}
          <div className="sm:col-span-2">
            <Button type="submit" loading={saving}>
              Save contact details
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
