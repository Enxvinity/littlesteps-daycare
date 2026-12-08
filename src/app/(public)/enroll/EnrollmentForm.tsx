/**
 * Author: Micah Grace Ramos
 * Date: December 5, 2026
 * File: src/app/(public)/enroll/EnrollmentForm.tsx
 *
 * Description:
 * This client component is the online enrollment and waitlist form. Its inputs
 * are the list of programs with availability, an optional pre-selected program,
 * and the family's entries: the child's name and date of birth, the guardian's
 * name, email, and phone, the preferred start date, and optional notes.
 * Processing keeps the fields in React state, validates them with
 * enrollmentRequestSchema, and sends them to POST /api/applications. The
 * response tells the family whether their application is pending review or
 * waitlisted, including their exact place in line. The output is a confirmation
 * screen and a new application in the owner dashboard.
 */
"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Field, Input, Select, Textarea, firstError } from "@/components/ui/FormControls";
import { apiRequest, ApiClientError, errorMessage } from "@/lib/api-client";
import { calgaryToday } from "@/lib/format";
import { enrollmentRequestSchema, type EnrollmentResponse } from "@/contracts/public-api";
import type { ProgramWithAvailability } from "@/lib/public-data";

type FieldErrors = Record<string, string[] | undefined>;

type EnrollmentFormProps = {
  programs: ProgramWithAvailability[];
  initialProgramSlug?: string;
};

export function EnrollmentForm({ programs, initialProgramSlug }: EnrollmentFormProps) {
  const startingProgram = programs.find((program) => program.slug === initialProgramSlug);

  // ---- Form fields ----
  const [programId, setProgramId] = useState(startingProgram?.id ?? "");
  const [childFirstName, setChildFirstName] = useState("");
  const [childLastName, setChildLastName] = useState("");
  const [childDateOfBirth, setChildDateOfBirth] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [preferredStartDate, setPreferredStartDate] = useState("");
  const [notes, setNotes] = useState("");

  // ---- Status ----
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<EnrollmentResponse | null>(null);

  const today = calgaryToday();
  const chosenProgram = programs.find((program) => program.id === programId);

  // ---- Submit: check in the browser, then POST /api/applications ----
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const body = {
      programId,
      childFirstName,
      childLastName,
      childDateOfBirth,
      guardianName,
      guardianEmail,
      guardianPhone,
      preferredStartDate,
      notes: notes.trim() === "" ? undefined : notes,
    };

    const check = enrollmentRequestSchema.safeParse(body);
    if (!check.success) {
      setFieldErrors(z.flattenError(check.error).fieldErrors);
      setFormError("Please fix the highlighted fields.");
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      const response = await apiRequest<EnrollmentResponse>("/api/applications", "POST", check.data);
      setResult(response);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      if (error instanceof ApiClientError && error.fieldErrors) {
        setFieldErrors(error.fieldErrors);
      }
      setFormError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  // ---- Confirmation screen (pending or waitlisted) ----
  if (result) {
    const waitlisted = result.status === "waitlisted";
    return (
      <Card className={waitlisted ? "border-2 border-coral" : "border-2 border-mint"}>
        {waitlisted ? (
          <>
            <p className="text-5xl font-extrabold">#{result.waitlistPosition}</p>
            <h2 className="mt-3 text-xl font-extrabold">
              You&apos;re #{result.waitlistPosition} on the {chosenProgram?.name ?? "program"} waitlist
            </h2>
            <p className="mt-1 text-ink-soft">This program is full right now. We contact families in waitlist order as spots open.</p>
          </>
        ) : (
          <>
            <h2 className="text-xl font-extrabold">Thanks! Application received.</h2>
            <p className="mt-1 text-ink-soft">The director will contact you within two business days.</p>
          </>
        )}
        <Link href="/" className="mt-5 inline-block font-semibold text-ink underline decoration-mint decoration-2 underline-offset-4">
          Back to the home page
        </Link>
      </Card>
    );
  }

  // ---- Application form ----
  return (
    <Card>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        {formError && <Alert tone="error">{formError}</Alert>}

        <Field label="Program" required error={firstError(fieldErrors, "programId")}>
          {({ id, describedBy, invalid }) => (
            <Select id={id} value={programId} onChange={(event) => setProgramId(event.target.value)} aria-describedby={describedBy} invalid={invalid}>
              <option value="">Choose a program…</option>
              {programs.map((program) => (
                <option key={program.id} value={program.id}>
                  {program.name} ({program.age_range}){program.availability?.open_spots === 0 ? " (waitlist only)" : ""}
                </option>
              ))}
            </Select>
          )}
        </Field>

        <h2 className="text-xs font-bold uppercase tracking-wider text-ink-soft">About your child</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="First name" required error={firstError(fieldErrors, "childFirstName")}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} value={childFirstName} onChange={(event) => setChildFirstName(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>
          <Field label="Last name" required error={firstError(fieldErrors, "childLastName")}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} value={childLastName} onChange={(event) => setChildLastName(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>
          <Field label="Date of birth" required error={firstError(fieldErrors, "childDateOfBirth")}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} type="date" max={today} value={childDateOfBirth} onChange={(event) => setChildDateOfBirth(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>
        </div>

        <h2 className="text-xs font-bold uppercase tracking-wider text-ink-soft">Parent or guardian</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" required error={firstError(fieldErrors, "guardianName")}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} autoComplete="name" value={guardianName} onChange={(event) => setGuardianName(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>
          <Field label="Email" required error={firstError(fieldErrors, "guardianEmail")}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} type="email" autoComplete="email" value={guardianEmail} onChange={(event) => setGuardianEmail(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>
          <Field label="Phone" required error={firstError(fieldErrors, "guardianPhone")}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} type="tel" autoComplete="tel" value={guardianPhone} onChange={(event) => setGuardianPhone(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>
          <Field label="Preferred start date" required error={firstError(fieldErrors, "preferredStartDate")}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} type="date" min={today} value={preferredStartDate} onChange={(event) => setPreferredStartDate(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>
        </div>

        <Field label="Notes" hint="Optional: allergies, siblings already enrolled, questions…" error={firstError(fieldErrors, "notes")}>
          {({ id, describedBy, invalid }) => (
            <Textarea id={id} rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
          )}
        </Field>

        <Button type="submit" variant="urgent" size="lg" loading={submitting} className="self-start">
          Submit application
        </Button>
      </form>
    </Card>
  );
}
