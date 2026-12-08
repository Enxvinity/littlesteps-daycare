/**
 * Author: Micah Grace Ramos
 * Date: December 5, 2026
 * File: src/contracts/public-api.ts
 *
 * Description:
 * This file is the agreed contract for the two public write endpoints in Track
 * A: POST /api/applications (online enrollment and waitlist) and POST
 * /api/contact (contact form). Its inputs are the JSON bodies that the public
 * Enroll and Contact forms send. Processing is done by the Zod schemas below,
 * which describe every field and its length limits and are used twice: in the
 * browser for instant feedback and on the server for trusted validation. The
 * response types describe exactly what each route returns. The outputs are the
 * exported schemas and types that keep the pages and routes in sync.
 */
import { z } from "zod";

// ---- Shared helpers ----
const isoDate = z.iso.date({ message: "Use the format YYYY-MM-DD." });
const text = (max: number) => z.string().trim().min(1, "Required.").max(max, `Must be ${max} characters or fewer.`);

// ---- POST /api/applications ----
// Maps 1:1 to the database function public.submit_enrollment_application(...)
export const enrollmentRequestSchema = z.object({
  programId: z.uuid("Choose a program."),
  childFirstName: text(60),
  childLastName: text(60),
  childDateOfBirth: isoDate,
  guardianName: text(120),
  guardianEmail: z.email("Enter a valid email address."),
  guardianPhone: z.string().trim().min(7, "Enter a phone number.").max(30),
  preferredStartDate: isoDate,
  notes: z.string().trim().max(2000).optional(),
});
export type EnrollmentRequest = z.infer<typeof enrollmentRequestSchema>;

export type EnrollmentResponse = {
  applicationId: string;
  status: "pending" | "waitlisted";
  waitlistPosition: number | null;
};

// ---- POST /api/contact ----
export const contactRequestSchema = z.object({
  name: text(120),
  email: z.email("Enter a valid email address."),
  phone: z.string().trim().max(30).optional(),
  subject: text(150),
  message: text(4000),
});
export type ContactRequest = z.infer<typeof contactRequestSchema>;

export type ContactResponse = { received: true };
