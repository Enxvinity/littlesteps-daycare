/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/staff/absences/[id]/route.ts
 *
 * Description:
 * This REST endpoint lets an educator or the owner acknowledge a parent's
 * absence or early-pickup notice identified by the id in the URL. Its input is a
 * PATCH request with { acknowledged: true | false }. Processing validates the id
 * and body, then records whether the notice has been seen, along with who
 * acknowledged it and when (or clears those fields when un-acknowledged), using
 * the caller's Supabase session so Row-Level Security limits this to staff and
 * the owner. Once acknowledged, the parent can no longer cancel the notice. The
 * output is JSON containing the updated AbsenceNoticeRow. Unknown ids return a
 * clear 404 message instead of failing silently.
 */
import { ApiError, ok, readIdParam, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { absenceAcknowledgeSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

export const PATCH = route(async (request: Request, { params }: Context) => {
  // ---- Validate input and role ----
  const id = await readIdParam(params);
  const { supabase, user } = await requireApiUser(["owner", "staff"]);
  const { acknowledged } = await readJson(request, absenceAcknowledgeSchema);

  // ---- Record who acknowledged it and when ----
  const updated = unwrap(
    await supabase
      .from("absence_notices")
      .update({
        acknowledged,
        acknowledged_by: acknowledged ? user.id : null,
        acknowledged_at: acknowledged ? new Date().toISOString() : null,
      })
      .eq("id", id)
      .select("*")
      .maybeSingle(),
  );
  if (!updated) throw new ApiError(404, "Notice not found.");
  return ok(updated);
});
