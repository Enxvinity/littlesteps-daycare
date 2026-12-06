/**
 * Author: [TEAMMATE PLACEHOLDER — Track A: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/(public)/contact/ContactForm.tsx
 *
 * Description:
 * This client component will be the public contact form. Its inputs are the
 * visitor's name, email, optional phone number, subject, and message. Processing
 * will keep the fields in React state, validate them with contactRequestSchema
 * for instant feedback, send them to POST /api/contact with apiRequest, show a
 * loading state while sending, and display either a thank-you message or the
 * field errors returned by the server. The output will be a stored message in
 * the owner's dashboard inbox and a clear confirmation for the visitor.
 */
"use client";

import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

// TODO (Track A): build the contact form.
//   1. useState for name, email, phone, subject, message, plus submitting / success / fieldErrors.
//   2. Use <Field>, <Input>, <Textarea> from "@/components/ui/FormControls" (see LoginForm.tsx for an example).
//   3. On submit: await apiRequest<ContactResponse>("/api/contact", "POST", body)
//      (apiRequest + ApiClientError from "@/lib/api-client"; types from "@/contracts/public-api").
//   4. On ApiClientError, show error.fieldErrors under each field; on success, clear the form and thank them.
export function ContactForm() {
  return (
    <Card>
      <CardTitle>Send us a message</CardTitle>
      <p className="text-sm text-ink-soft">The contact form is coming soon. In the meantime, please call or email the centre.</p>
      <Button className="mt-4" disabled>
        Send message
      </Button>
    </Card>
  );
}
