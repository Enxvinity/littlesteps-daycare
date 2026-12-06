/**
 * Author: [TEAMMATE PLACEHOLDER — Track B: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/api/parent/absences/[id]/route.ts
 *
 * Description:
 * This REST endpoint will let a parent cancel one of their own absence or
 * early-pickup notices. Its input is a DELETE request from a signed-in parent
 * with the notice id in the URL. Processing will validate the id, confirm the
 * parent role, and delete the notice; Row-Level Security only allows deleting
 * the parent's own notices that are dated today or later and that staff have not
 * yet acknowledged, so a parent cannot silently remove a notice the team already
 * planned around. The output will be JSON { data: { deleted: true } }, or a 404
 * when nothing could be deleted. Until implemented it returns 501.
 */
import { notImplemented, route } from "@/lib/api";

// TODO (Track B): implement DELETE /api/parent/absences/[id]
//   1. Add the second argument: (request: Request, { params }: { params: Promise<{ id: string }> })
//   2. const id = await readIdParam(params);
//   3. const { supabase } = await requireApiUser(["parent"]);
//   4. const deleted = unwrap(await supabase.from("absence_notices").delete().eq("id", id).select("id"));
//   5. If deleted is empty, throw new ApiError(404, "This notice can no longer be cancelled.");
//   6. return ok({ deleted: true });
export const DELETE = route(async () => {
  return notImplemented("Absence notice cancellation");
});
