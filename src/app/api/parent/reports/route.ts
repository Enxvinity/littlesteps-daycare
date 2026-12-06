/**
 * Author: [TEAMMATE PLACEHOLDER — Track B: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/api/parent/reports/route.ts
 *
 * Description:
 * This REST endpoint will return recent daily reports for the signed-in
 * parent's children. Its input is a GET request with optional ?childId= and
 * ?limit= query parameters, validated by parentReportsQuerySchema. Processing
 * will confirm the parent role, load daily_reports newest first with the child's
 * name and the educator's name, and filter by child when one is selected; Row-
 * Level Security already limits rows to the parent's own children. The output
 * will be JSON { data: ParentReport[] } for the portal's daily feed. Until
 * implemented it returns 501 Not Implemented.
 */
import { notImplemented, route } from "@/lib/api";

// TODO (Track B): implement GET /api/parent/reports
//   1. const { supabase } = await requireApiUser(["parent"]);
//   2. const { childId, limit } = readQuery(request, parentReportsQuerySchema);
//   3. Query daily_reports with REPORT_SELECT from "@/lib/reports" (it joins child + author),
//      .order("report_date", { ascending: false }).limit(limit), and .eq("child_id", childId) when given.
//   4. Map each row to ParentReport: childName = `${child.first_name} ${child.last_name}`, authorName = author?.full_name.
//   5. return ok(reports);
export const GET = route(async () => {
  return notImplemented("Parent daily reports");
});
