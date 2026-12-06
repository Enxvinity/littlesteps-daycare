/**
 * Author: [TEAMMATE PLACEHOLDER — Track B: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/api/parent/attendance/route.ts
 *
 * Description:
 * This REST endpoint will return check-in and check-out history for the
 * signed-in parent's children. Its input is a GET request with optional
 * ?childId= and ?from= (YYYY-MM-DD) parameters validated by
 * parentAttendanceQuerySchema. Processing will confirm the parent role, load
 * attendance rows from the chosen date onward (default: 14 days ago) with each
 * child's name, newest first, letting Row-Level Security restrict rows to the
 * parent's own children. The output will be JSON { data: ParentAttendance[] }
 * for the portal's attendance page. Until implemented it returns 501.
 */
import { notImplemented, route } from "@/lib/api";

// TODO (Track B): implement GET /api/parent/attendance
//   1. const { supabase } = await requireApiUser(["parent"]);
//   2. const { childId, from } = readQuery(request, parentAttendanceQuerySchema);
//   3. Default `from` to 14 days before calgaryToday() (from "@/lib/format").
//   4. supabase.from("attendance").select("*, child:children(first_name, last_name)")
//        .gte("attendance_date", from).order("attendance_date", { ascending: false })
//   5. Map to ParentAttendance (add childName) and return ok(rows).
export const GET = route(async () => {
  return notImplemented("Parent attendance history");
});
