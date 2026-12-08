/**
 * Author: Millie Julianne Padua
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
import { ApiError, ok, readIdParam, requireApiUser, unwrap, route } from "@/lib/api";

export const DELETE = route(
  async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
    
    //1. Read and validate the id from the URL
    const id = await readIdParam(params);

    //2. Only parents may call this
    const { supabase } = await requireApiUser (["parent"]);

    //3. Try to delete. RLS only allows the parent's own notices that are 
    // today or later and not yet acknowledged by staff.
    const deleted = unwrap(
      await supabase.from("absence_notices").delete().eq("id", id).select("id")
    ) as { id: string } [];

    //4. Nothing deleted = not theirs, in the past, or already acknowledged
    if (deleted.length === 0) {
      throw new ApiError(404, "This notice can no longer be cancelled.");
    }

  return ok({deleted: true});
});
