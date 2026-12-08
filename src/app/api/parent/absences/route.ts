/**
 * Author: Millie Julianne Padua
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


import { ok, requireApiUser, route, unwrap } from "@/lib/api";
import { absenceNoticeRequestSchema, type ParentAbsence } from "@/contracts/parent-api";
import type { AbsenceNoticeRow } from "@/types/database";

//What one row looks like after the join
type AbsenceRowWithName = AbsenceNoticeRow & {
  child: { first_name: string; last_name: string };
};

// GET /api/parent/absences
export const GET = route(async () => {

  //1. Only parents may call this
  const { supabase, user } = await requireApiUser(["parent"]);

  //2. This parent's notices with the child's name, newest date first
  const rows = unwrap(
    await supabase
      .from("absence_notices")
      .select("*, child:children(first_name, last_name)")
      .eq("parent_id", user.id)
      .order("notice_date", { ascending: false })
  ) as AbsenceRowWithName[];

  //Add childName, drop the nested child object
  const notices: ParentAbsence[] = rows.map((row) => {
    const {child, ...notice} = row;
    return {
      ...notice,
      childName: `${child.first_name} ${child.last_name}`,
    };
  });

  return ok(notices);
});


//POST /api/parent/absences
export const POST = route(async (request: Request) => {

  //1. Only parents may call this
  const { supabase, user } = await requireApiUser(["parent"]);

  //2. Validate the form body
  const input = absenceNoticeRequestSchema.parse(await request.json());

  //Insert the notice. RLS rejects other families' children and past dates
  // (that comes back as a 403 through handleRouteError automatically).
  const created = unwrap(
    await supabase
      .from("absence_notices")
      .insert({
        child_id: input.childId,
        parent_id: user.id,
        notice_type: input.noticeType,
        notice_date: input.noticeDate,
        pickup_time: input.noticeType === "absence" ? null : input.pickupTime,
        reason: input.reason ?? null,
      })
      .select("*")
      .single()
  );

  //4. 201 = created
  return ok(created, 201);
});
