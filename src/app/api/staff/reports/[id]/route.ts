/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/staff/reports/[id]/route.ts
 *
 * Description:
 * This REST endpoint edits or deletes one daily report identified by the id in
 * the URL. Inputs are a PUT request containing the full report form (same shape
 * as creating a report) or a DELETE request, both from signed-in staff or the
 * owner. Processing validates the data with Zod, clears incident details when no
 * incident is reported, records the editing educator as the author, and applies
 * the change through the user's Supabase session so Row-Level Security re-checks
 * the role; moving a report onto a day that already has one returns a 409
 * message. Outputs are JSON: the updated ReportWithChild for PUT and { deleted:
 * true } for DELETE. Only staff and the owner may call either method. A missing
 * report returns a 404 message.
 */
import { ApiError, ok, readIdParam, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { reportToRow } from "@/lib/mappers";
import { REPORT_SELECT, flattenReport, type RawReport } from "@/lib/reports";
import { dailyReportSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

// ---- PUT: update a report ----
export const PUT = route(async (request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase, user } = await requireApiUser(["owner", "staff"]);
  const input = await readJson(request, dailyReportSchema);

  const result = await supabase
    .from("daily_reports")
    .update({ ...reportToRow(input), author_id: user.id })
    .eq("id", id)
    .select(REPORT_SELECT)
    .maybeSingle();

  if (result.error?.code === "23505") {
    throw new ApiError(409, "That child already has a report on the chosen day.");
  }
  const updated = unwrap(result) as unknown as RawReport | null;
  if (!updated) throw new ApiError(404, "Report not found.");
  return ok(flattenReport(updated));
});

// ---- DELETE: remove a report ----
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner", "staff"]);

  const deleted = unwrap(await supabase.from("daily_reports").delete().eq("id", id).select("id"));
  if (!deleted || deleted.length === 0) throw new ApiError(404, "Report not found.");
  return ok({ deleted: true });
});
