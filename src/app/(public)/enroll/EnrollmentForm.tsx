/**
 * Author: [TEAMMATE PLACEHOLDER — Track A: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/(public)/enroll/EnrollmentForm.tsx
 *
 * Description:
 * This client component will be the online enrollment and waitlist form. Its
 * inputs are the chosen program, the child's first and last name and date of
 * birth, the guardian's name, email, and phone, the preferred start date, and
 * optional notes. Processing will keep the fields in React state, validate them
 * with enrollmentRequestSchema, send them to POST /api/applications, and read
 * the response to tell the family whether their application is pending review
 * or waitlisted (including their position in line). The output will be a
 * confirmation screen and a new application visible in the owner dashboard.
 */
"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

// TODO (Track A): build the enrollment form.
//   1. Accept props: { programs: ProgramWithAvailability[]; initialProgramSlug?: string }
//      (type from "@/lib/public-data" — import it with `import type` so no server code is bundled).
//   2. Program <Select>; next to each option show "(waitlist only)" when availability.open_spots === 0.
//   3. Fields: child first/last name, date of birth (type="date"), guardian name, email, phone,
//      preferred start date (min = today), notes. Use the Field/Input components.
//   4. Submit: const result = await apiRequest<EnrollmentResponse>("/api/applications", "POST", body)
//   5. If result.status === "waitlisted", show "You're #<waitlistPosition> on the waitlist";
//      otherwise "Thanks! The director will contact you within two business days."
//   6. Show server field errors (ApiClientError.fieldErrors) under the matching inputs.
export function EnrollmentForm() {
  return (
    <Card>
      <p className="font-semibold">Online applications are opening soon.</p>
      <p className="mt-1 text-sm text-ink-soft">Please call the centre to apply in the meantime.</p>
      <Button className="mt-4" variant="urgent" disabled>
        Submit application
      </Button>
    </Card>
  );
}
