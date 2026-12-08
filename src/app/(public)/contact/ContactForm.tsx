/**
 * Author: Micah Grace Ramos
 * Date: December 5, 2026
 * File: src/app/(public)/contact/ContactForm.tsx
 *
 * Description:
 * This client component is the public contact form. Its inputs are the visitor's
 * name, email, optional phone number, subject, and message. Processing keeps the
 * fields in React state, checks them with contactRequestSchema for instant
 * feedback, and sends them to POST /api/contact with apiRequest while showing a
 * loading state. Field errors from either check are shown under the matching
 * inputs. The output is a stored message in the owner's dashboard inbox and a
 * clear thank-you message for the visitor.
 */
"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Field, Input, Textarea, firstError } from "@/components/ui/FormControls";
import { apiRequest, ApiClientError, errorMessage } from "@/lib/api-client";
import { contactRequestSchema, type ContactResponse } from "@/contracts/public-api";

type FieldErrors = Record<string, string[] | undefined>;

export function ContactForm() {
  // ---- Form fields ----
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  // ---- Status ----
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  // ---- Submit: check in the browser, then POST /api/contact ----
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccess(false);
    setFormError(null);

    const body = { name, email, phone: phone.trim() === "" ? undefined : phone, subject, message };

    const check = contactRequestSchema.safeParse(body);
    if (!check.success) {
      setFieldErrors(z.flattenError(check.error).fieldErrors);
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      await apiRequest<ContactResponse>("/api/contact", "POST", check.data);
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
      setSuccess(true);
    } catch (error) {
      if (error instanceof ApiClientError && error.fieldErrors) {
        setFieldErrors(error.fieldErrors);
      }
      setFormError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  // ---- Form ----
  return (
    <Card>
      <CardTitle>Send us a message</CardTitle>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {success && <Alert tone="success">Thanks! Your message was sent. We will reply within one business day.</Alert>}
        {formError && <Alert tone="error">{formError}</Alert>}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" required error={firstError(fieldErrors, "name")}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>

          <Field label="Email" required error={firstError(fieldErrors, "email")}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>

          <Field label="Phone" hint="Optional" error={firstError(fieldErrors, "phone")}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>

          <Field label="Subject" required error={firstError(fieldErrors, "subject")}>
            {({ id, describedBy, invalid }) => (
              <Input id={id} placeholder="Booking a tour" value={subject} onChange={(event) => setSubject(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
            )}
          </Field>
        </div>

        <Field label="Message" required error={firstError(fieldErrors, "message")}>
          {({ id, describedBy, invalid }) => (
            <Textarea id={id} rows={5} value={message} onChange={(event) => setMessage(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
          )}
        </Field>

        <Button type="submit" size="lg" loading={submitting} className="self-start">
          Send message
        </Button>
      </form>
    </Card>
  );
}
