/**
 * Author: Millie Julianne Padua
 * Date: December 5, 2026
 * File: src/app/api/parent/attendance/route.ts
 *
 * Description:
 * This REST endpoint returns check-in and check-out history for the signed-in
 * parent's children. Its input is a GET request with optional ?childId= and
 * ?from= (YYYY-MM-DD) parameters, validated by parentAttendanceQuerySchema
 * through readQuery. Processing confirms the parent role and loads attendance
 * rows from the chosen date onward, defaulting to 14 days ago, with each child's
 * name and the newest day first. Row-Level Security restricts the rows to the
 * parent's own children. The output is JSON { data: ParentAttendance[] } for the
 * portal's attendance page.
 */
import { ok, readQuery, requireApiUser, route, unwrap } from "@/lib/api";
import { calgaryToday } from "@/lib/format";
import { parentAttendanceQuerySchema, type ParentAttendance } from "@/contracts/parent-api";
import type { AttendanceRow } from "@/types/database";

// What one row looks like after the join
type AttendanceRowWithName = AttendanceRow & {
  child: { first_name: string; last_name: string };
};

// Returns the date 14 days before today, as "YYYY-MM-DD"
function fourteenDaysAgo(): string {
  const date = new Date(`${calgaryToday()}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 14);
  return date.toISOString().slice(0, 10);
}

// ---- GET /api/parent/attendance?childId=&from= ----
export const GET = route(async (request: Request) => {
  
  // ---- 1. Only parents may call this ----
  const { supabase } = await requireApiUser(["parent"]);

  // ---- 2. Read the optional filters from the URL ----
  const { childId, from } = readQuery(request, parentAttendanceQuerySchema);

  // ---- 3. Default "from" to 14 days ago ----
  const startDate = from ?? fourteenDaysAgo();

  // ---- 4. Load attendance with the child's name, newest first ----
  let query = supabase
    .from("attendance")
    .select("*, child: children(first_name, last_name)")
    .gte("attendance_date", startDate)
    .order("attendance_date", {ascending: false});

  if (childId) {
    query = query.eq("child_id", childId);
  }

  const rows = unwrap(await query) as AttendanceRowWithName[];

  // ---- 5. Add childName, drop the nested child object ----
  const attendance: ParentAttendance[] = rows.map((row) => {
    const { child, ...record } = row;
    return {
      ...record,
      childName: `${child.first_name} ${child.last_name}`,
    };
  });

  // ---- 6. Send them back ----
  return ok(attendance);
});
