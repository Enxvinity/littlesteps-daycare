/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/staff/reports/route.ts
 *
 * Description:
 * This REST endpoint lists and creates children's daily reports for educators.
 * Inputs are a GET request with optional ?date= and ?childId= filters, or a POST
 * request whose JSON body holds the child, date, number of meals eaten, what
 * they ate, nap hours, mood, activities, toileting or diaper notes, an incident
 * flag with details, and a personal educator note. Processing checks the staff
 * or owner role, validates the report with Zod (an incident must include
 * details), and stores it with the signed-in educator as author; the database
 * allows one report per child per day, so a duplicate returns a 409 message
 * asking the educator to edit the existing report. Outputs are JSON: { data:
 * ReportWithChild[] } for GET and the created report (status 201) for POST. Each
 * report is returned with the child's name and the educator's name already
 * attached.
 */
import { ApiError, ok, readJson, readQuery, requireApiUser, route, unwrap } from "@/lib/api";
import { reportToRow } from "@/lib/mappers";
import { REPORT_SELECT, flattenReport, type RawReport } from "@/lib/reports";
import { dailyReportSchema, reportQuerySchema } from "@/lib/validation";

// ---- GET: list reports ----
export const GET = route(async (request: Request) => {
  const { supabase } = await requireApiUser(["owner", "staff"]);
  const { date, childId } = readQuery(request, reportQuerySchema);

  let query = supabase.from("daily_reports").select(REPORT_SELECT).order("report_date", { ascending: false }).limit(100);
  if (date) query = query.eq("report_date", date);
  if (childId) query = query.eq("child_id", childId);

  const rows = unwrap(await query) as unknown as RawReport[];
  return ok(rows.map(flattenReport));
});

// ---- POST: create a report ----
export const POST = route(async (request: Request) => {
  const { supabase, user } = await requireApiUser(["owner", "staff"]);
  const input = await readJson(request, dailyReportSchema);

  const result = await supabase
    .from("daily_reports")
    .insert({ ...reportToRow(input), author_id: user.id })
    .select(REPORT_SELECT)
    .single();

  if (result.error?.code === "23505") {
    throw new ApiError(409, "A report already exists for this child on that day. Open it from the list to edit it.");
  }
  return ok(flattenReport(unwrap(result) as unknown as RawReport), 201);
});
