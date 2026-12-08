/**
 * Author: Micah Grace Ramos
 * Date: December 5, 2026
 * File: src/app/api/applications/route.ts
 *
 * Description:
 * This public REST endpoint receives online enrollment applications from the
 * Enroll page. Its input is a POST request from any visitor (no sign-in) whose
 * JSON body matches enrollmentRequestSchema in src/contracts/public-api.ts.
 * Processing validates the body with readJson, then calls the
 * submit_enrollment_application database function, which locks the program row,
 * checks capacity, and either stores the application as pending or adds it to
 * the end of the waitlist in one transaction. Because of that lock, two families
 * applying at the same moment can never get the same waitlist position. The
 * output is JSON { data: EnrollmentResponse } with status 201, or a clear 400
 * error explaining what was wrong.
 */
import { ApiError, ok, publicClient, readJson, route, unwrap } from "@/lib/api";
import { enrollmentRequestSchema, type EnrollmentResponse } from "@/contracts/public-api";

// ---- Shape of one row returned by the database function ----
type SubmitResult = {
  application_id: string;
  application_status: "pending" | "waitlisted";
  waitlist_position: number | null;
};

export const POST = route(async (request) => {
  // ---- 1. Validate the body ----
  const input = await readJson(request, enrollmentRequestSchema);

  // ---- 2. Call the atomic database function (per-request client) ----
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

  // ---- 3. Convert to the camelCase response ----
  const row = rows[0];
  if (!row) throw new ApiError(500, "The application could not be saved. Please try again.");
  const response: EnrollmentResponse = {
    applicationId: row.application_id,
    status: row.application_status,
    waitlistPosition: row.waitlist_position,
  };

  return ok(response, 201);
});
