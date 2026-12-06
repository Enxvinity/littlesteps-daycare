/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/staff/reports/DailyReportForm.tsx
 *
 * Description:
 * This client component is the form an educator fills in for one child's daily
 * report. Its inputs are the child, the report date, an existing report (when
 * editing), and the educator's entries: meals eaten (0 to 6) with what they ate,
 * nap length in half-hour steps, mood, activities, diaper or toileting notes, an
 * incident flag with details, and a personal note for the family. Processing
 * keeps every field in React state, shows the incident details box only when an
 * incident is ticked, sends POST for a new report or PUT for an edit (and DELETE
 * to remove one), and maps any API validation errors back onto the matching
 * fields. The output is a saved report and a callback that tells the parent page
 * to refresh its checklist.
 */
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Alert, Badge } from "@/components/ui/Feedback";
import { Checkbox, Field, Input, Select, Textarea, firstError } from "@/components/ui/FormControls";
import { ApiClientError, apiRequest, errorMessage } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { MOODS, type Mood } from "@/types/database";
import type { ChildListItem, ReportWithChild } from "@/types/api";

type Props = {
  child: ChildListItem;
  date: string;
  existing: ReportWithChild | null;
  onSaved: (message: string) => void;
  onCancel: () => void;
};

const MOOD_LABEL: Record<Mood, string> = { happy: "Happy", calm: "Calm", tired: "Tired", fussy: "Fussy", upset: "Upset" };
const NAP_OPTIONS = Array.from({ length: 13 }, (_, index) => index * 0.5);

export function DailyReportForm({ child, date, existing, onSaved, onCancel }: Props) {
  // ---- Form state (pre-filled when editing) ----
  const [mealsEaten, setMealsEaten] = useState(existing?.meals_eaten ?? 2);
  const [mealNotes, setMealNotes] = useState(existing?.meal_notes ?? "");
  const [napHours, setNapHours] = useState(Number(existing?.nap_hours ?? 1.5));
  const [mood, setMood] = useState<Mood>(existing?.mood ?? "happy");
  const [activities, setActivities] = useState(existing?.activities ?? "");
  const [toiletingNotes, setToiletingNotes] = useState(existing?.toileting_notes ?? "");
  const [hadIncident, setHadIncident] = useState(existing?.had_incident ?? false);
  const [incidentDetails, setIncidentDetails] = useState(existing?.incident_details ?? "");
  const [educatorNote, setEducatorNote] = useState(existing?.educator_note ?? "");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const childName = `${child.first_name} ${child.last_name}`;

  // ---- Save ----
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setFieldErrors(undefined);
    const body = {
      childId: child.id,
      reportDate: date,
      mealsEaten,
      mealNotes,
      napHours,
      mood,
      activities,
      toiletingNotes,
      hadIncident,
      incidentDetails: hadIncident ? incidentDetails : null,
      educatorNote,
    };
    try {
      if (existing) await apiRequest(`/api/staff/reports/${existing.id}`, "PUT", body);
      else await apiRequest("/api/staff/reports", "POST", body);
      onSaved(`${childName}'s report for ${formatDate(date)} is saved and visible to their family.`);
    } catch (caught) {
      if (caught instanceof ApiClientError) setFieldErrors(caught.fieldErrors);
      setError(errorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!existing) return;
    try {
      await apiRequest(`/api/staff/reports/${existing.id}`, "DELETE");
      onSaved(`${childName}'s report was deleted.`);
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

  return (
    <Card>
      <CardTitle action={child.allergies ? <Badge tone="coral">Allergy: {child.allergies}</Badge> : undefined}>
        {existing ? "Edit" : "New"} report · {childName}
      </CardTitle>

      <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2" noValidate>
        {error && (
          <div className="sm:col-span-2">
            <Alert tone="error">{error}</Alert>
          </div>
        )}

        {/* ---- Meals ---- */}
        <Field label="Meals and snacks eaten" error={firstError(fieldErrors, "mealsEaten")} required>
          {({ id }) => (
            <Select id={id} value={mealsEaten} onChange={(e) => setMealsEaten(Number(e.target.value))}>
              {[0, 1, 2, 3, 4, 5, 6].map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </Select>
          )}
        </Field>

        {/* ---- Nap ---- */}
        <Field label="Nap length" error={firstError(fieldErrors, "napHours")} required>
          {({ id }) => (
            <Select id={id} value={napHours} onChange={(e) => setNapHours(Number(e.target.value))}>
              {NAP_OPTIONS.map((hours) => (
                <option key={hours} value={hours}>
                  {hours === 0 ? "No nap" : `${hours} hour${hours === 1 ? "" : "s"}`}
                </option>
              ))}
            </Select>
          )}
        </Field>

        <div className="sm:col-span-2">
          <Field label="What they ate" hint="e.g. Oatmeal and berries, most of the chicken and rice, apple slices." error={firstError(fieldErrors, "mealNotes")}>
            {({ id, invalid, describedBy }) => <Textarea id={id} rows={2} value={mealNotes} onChange={(e) => setMealNotes(e.target.value)} invalid={invalid} aria-describedby={describedBy} />}
          </Field>
        </div>

        {/* ---- Mood ---- */}
        <fieldset className="sm:col-span-2">
          <legend className="mb-2 text-sm font-semibold">Mood today</legend>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((option) => (
              <label key={option} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold ${mood === option ? "border-ink bg-mint" : "border-line bg-white text-ink-soft"}`}>
                <input type="radio" name="mood" value={option} checked={mood === option} onChange={() => setMood(option)} className="sr-only" />
                {MOOD_LABEL[option]}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="sm:col-span-2">
          <Field label="Activities" error={firstError(fieldErrors, "activities")}>
            {({ id, invalid }) => <Textarea id={id} rows={2} value={activities} onChange={(e) => setActivities(e.target.value)} invalid={invalid} />}
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field label="Diapers / toileting" hint="Optional. Times and wet/BM, or potty tries." error={firstError(fieldErrors, "toiletingNotes")}>
            {({ id, invalid, describedBy }) => <Input id={id} value={toiletingNotes} onChange={(e) => setToiletingNotes(e.target.value)} invalid={invalid} aria-describedby={describedBy} />}
          </Field>
        </div>

        {/* ---- Incident ---- */}
        <div className="space-y-3 sm:col-span-2">
          <Checkbox label="There was an incident or injury today" checked={hadIncident} onChange={(e) => setHadIncident(e.target.checked)} />
          {hadIncident && (
            <Field label="What happened and what was done" error={firstError(fieldErrors, "incidentDetails")} required>
              {({ id, invalid }) => <Textarea id={id} rows={3} value={incidentDetails} onChange={(e) => setIncidentDetails(e.target.value)} invalid={invalid} />}
            </Field>
          )}
        </div>

        <div className="sm:col-span-2">
          <Field label="A note for the family" hint="One real moment from their day goes a long way." error={firstError(fieldErrors, "educatorNote")}>
            {({ id, invalid, describedBy }) => <Textarea id={id} rows={3} value={educatorNote} onChange={(e) => setEducatorNote(e.target.value)} invalid={invalid} aria-describedby={describedBy} />}
          </Field>
        </div>

        {/* ---- Actions ---- */}
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button type="submit" loading={saving}>
            {existing ? "Save changes" : "Save report"}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          {existing && (
            <span className="ml-auto">
              <ConfirmButton label="Delete report" size="md" onConfirm={handleDelete} />
            </span>
          )}
        </div>
      </form>
    </Card>
  );
}
