/**
 * Author: Micah Grace Ramos
 * Date: December 5, 2026
 * File: src/app/api/applications/route.ts
 *
 * Description:
 * This public REST endpoint will receive online enrollment applications from
 * the Enroll page. Its input is a POST request from any visitor (no sign-in)
 * whose JSON body matches enrollmentRequestSchema in src/contracts/public-api.ts.
 * Processing will validate the body, then call the submit_enrollment_application
 * database function, which locks the program row, checks capacity, and either
 * stores the application as pending or places it on the waitlist at the next
 * position, all in one transaction so simultaneous submissions never collide.
 * The output will be JSON shaped as { data: EnrollmentResponse } with status
 * 201, or a clear 400 error. Until implemented it returns 501 Not Implemented.
 */
import { ok, publicClient, readJson, route, unwrap } from "@/lib/api";
import { enrollmentRequestSchema, type EnrollmentResponse } from "@/contracts/public-api";

type SubmitResult = {
  application_id: string;
  application_status: "pending" | "waitlisted";
  waitlist_position: number | null;
};

export const POST = route(async (request) => {
  const input = await readJson(request, enrollmentRequestSchema);

  const supabase = await publicClient();

  const rows = unwrap(
    await supabase.rpc("submit_enrollment_application", {
      p_program_id: input.programId,
      p_child_first_name: input.childFirstName,
      p_child_last_name: input.childLastName,
      p_child_date_of_birth: input.childDateOfBirth,
      p_guardian_name: input.guardianName,
      p_guardian_email: input.guardianEmail,
      p_guardian_phone: input.guardianPhone,
      p_preferred_start_date: input.preferredStartDate,
      p_notes: input.notes || null,
    }),
  ) as SubmitResult[];

  const row = rows[0];
  const response: EnrollmentResponse = {
    applicationId: row.application_id,
    status: row.application_status,
    waitlistPosition: row.waitlist_position,
  };

  return ok(response, 201);
});
