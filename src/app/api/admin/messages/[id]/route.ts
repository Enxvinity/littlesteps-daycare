/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/messages/[id]/route.ts
 *
 * Description:
 * This REST endpoint updates or deletes one contact-form message identified by
 * the id in the URL. Inputs are a PATCH request with { isRead } to mark the
 * message read or unread, or a DELETE request to remove it, both from a signed-
 * in owner. Processing validates the id and body, then performs the partial
 * update or the deletion through the owner's Supabase session, returning a 404
 * error if the message no longer exists. Outputs are JSON: the updated
 * ContactMessageRow for PATCH and { deleted: true } for DELETE. Only the owner
 * can call either method because requireApiUser checks the role first. Row-Level
 * Security repeats that check inside the database.
 */
import { ApiError, ok, readIdParam, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { messageUpdateSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

// ---- PATCH: mark read/unread ----
export const PATCH = route(async (request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner"]);
  const { isRead } = await readJson(request, messageUpdateSchema);

  const updated = unwrap(await supabase.from("contact_messages").update({ is_read: isRead }).eq("id", id).select("*").maybeSingle());
  if (!updated) throw new ApiError(404, "Message not found.");
  return ok(updated);
});

// ---- DELETE: remove a message ----
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner"]);

  const deleted = unwrap(await supabase.from("contact_messages").delete().eq("id", id).select("id"));
  if (!deleted || deleted.length === 0) throw new ApiError(404, "Message not found.");
  return ok({ deleted: true });
});
