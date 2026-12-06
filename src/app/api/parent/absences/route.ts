/**
 * Author: [TEAMMATE PLACEHOLDER — Track B: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/api/parent/absences/route.ts
 *
 * Description:
 * This REST endpoint will let a signed-in parent list and submit absence or
 * early-pickup notices from their phone. Inputs are a GET request, or a POST
 * request whose JSON body matches absenceNoticeRequestSchema (child, type, date,
 * pickup time for early pickups, and an optional reason). Processing will
 * confirm the parent role, validate the body, and insert the notice with the
 * current user as parent_id; Row-Level Security only accepts notices for the
 * parent's own children dated today or later. The outputs will be JSON
 * { data: ParentAbsence[] } for GET and the created notice (status 201) for
 * POST; staff see new notices instantly on their attendance board. Until
 * implemented both methods return 501.
 */
import { notImplemented, route } from "@/lib/api";

// TODO (Track B): implement GET /api/parent/absences
//   1. const { supabase, user } = await requireApiUser(["parent"]);
//   2. Select absence_notices with child:children(first_name, last_name) where parent_id = user.id,
//      ordered by notice_date descending; map to ParentAbsence and return ok(rows).
export const GET = route(async () => {
  return notImplemented("Parent absence list");
});

// TODO (Track B): implement POST /api/parent/absences
//   1. const { supabase, user } = await requireApiUser(["parent"]);
//   2. const input = await readJson(request, absenceNoticeRequestSchema);
//   3. Insert { child_id, parent_id: user.id, notice_type, notice_date, pickup_time (null for absence), reason }
//      and .select("*").single().
//   4. A 403 from the database means the child is not theirs or the date is in the past —
//      handleRouteError already maps code 42501 to a 403 message.
//   5. return ok(created, 201);
export const POST = route(async () => {
  return notImplemented("Absence notice submission");
});
