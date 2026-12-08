/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/announcements/[id]/route.ts
 *
 * Description:
 * This REST endpoint edits or deletes one announcement identified by the id in
 * the URL. Inputs are a PUT request with the full announcement form (title,
 * body, pinned flag) or a DELETE request, from signed-in staff or the owner;
 * parents receive a 403 error. Processing validates the id and body, then
 * updates or removes the row through the caller's Supabase session so the
 * database's Row-Level Security policy confirms the role a second time. Outputs
 * are JSON: the updated AnnouncementRow for PUT and { deleted: true } for
 * DELETE. Validation errors are returned per field. A missing announcement
 * returns a 404 message.
 */
import { ApiError, ok, readIdParam, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { announcementToRow } from "@/lib/mappers";
import { announcementSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

// ---- PUT: update ----
export const PUT = route(async (request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner", "staff"]);
  const input = await readJson(request, announcementSchema);

  const updated = unwrap(await supabase.from("announcements").update(announcementToRow(input)).eq("id", id).select("*").maybeSingle());
  if (!updated) throw new ApiError(404, "Announcement not found.");
  return ok(updated);
});

// ---- DELETE: remove ----
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner", "staff"]);

  const deleted = unwrap(await supabase.from("announcements").delete().eq("id", id).select("id"));
  if (!deleted || deleted.length === 0) throw new ApiError(404, "Announcement not found.");
  return ok({ deleted: true });
});
