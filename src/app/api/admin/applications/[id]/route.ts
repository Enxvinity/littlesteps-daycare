/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/applications/[id]/route.ts
 *
 * Description:
 * This REST endpoint lets the owner view, decide on, or delete a single
 * enrollment application identified by the id in the URL. Inputs are a GET
 * request, a PATCH request with { action: "approve" | "decline" }, or a DELETE
 * request, each from a signed-in owner. Processing validates the id and body,
 * then calls the approve_application or decline_application PostgreSQL function
 * so the capacity check, child record creation, status change, and waitlist
 * renumbering all happen atomically inside one locked transaction, even if two
 * owners click at the same moment. Outputs are JSON: the application for GET, {
 * status, childId } for PATCH, and { deleted: true } for DELETE. Errors raised
 * inside the database functions, such as a full program, are returned as
 * readable 400 messages. Only the owner can call any of the three methods.
 */
import { ApiError, ok, readIdParam, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { applicationActionSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

// ---- GET one application ----
export const GET = route(async (_request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner"]);

  const application = unwrap(
    await supabase.from("enrollment_applications").select("*, program:programs(id, name, slug)").eq("id", id).maybeSingle(),
  );
  if (!application) throw new ApiError(404, "Application not found.");
  return ok(application);
});

// ---- PATCH: approve or decline (atomic database functions) ----
export const PATCH = route(async (request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner"]);
  const { action } = await readJson(request, applicationActionSchema);

  if (action === "approve") {
    const childId = unwrap(await supabase.rpc("approve_application", { p_application_id: id })) as string;
    return ok({ status: "approved", childId });
  }

  unwrap(await supabase.rpc("decline_application", { p_application_id: id }));
  return ok({ status: "declined", childId: null });
});

// ---- DELETE: remove an application record ----
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner"]);

  const deleted = unwrap(await supabase.from("enrollment_applications").delete().eq("id", id).select("id"));
  if (!deleted || deleted.length === 0) throw new ApiError(404, "Application not found.");
  return ok({ deleted: true });
});
