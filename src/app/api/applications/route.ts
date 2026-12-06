/**
 * Author: [TEAMMATE PLACEHOLDER — Track A: Millie Julianne Padua OR Micah Grace Ramos]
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
import { notImplemented, route } from "@/lib/api";

// TODO (Track A): implement POST /api/applications
//   1. Read and validate the body:
//        const input = await readJson(request, enrollmentRequestSchema);
//      (import readJson/ok/publicClient from "@/lib/api" and the schema from "@/contracts/public-api")
//   2. Create a per-request client: const supabase = await publicClient();
//   3. Call the atomic database function with supabase.rpc("submit_enrollment_application", {
//        p_program_id, p_child_first_name, p_child_last_name, p_child_date_of_birth,
//        p_guardian_name, p_guardian_email, p_guardian_phone, p_preferred_start_date, p_notes })
//   4. The RPC returns an array with one row { application_id, application_status, waitlist_position }.
//      Map it to EnrollmentResponse (camelCase) and return ok(response, 201).
//   5. Use unwrap(...) so database errors (e.g. "Program not found") become proper HTTP errors.
//   6. Test: submit to the Infant program (it is full) and confirm you get status "waitlisted".
export const POST = route(async () => {
  return notImplemented("Online enrollment");
});
