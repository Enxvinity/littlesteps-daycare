/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/invites/[id]/route.ts
 *
 * Description:
 * This REST endpoint cancels an account invitation that has not been used yet.
 * Its input is a DELETE request from a signed-in owner with the invitation id in
 * the URL. Processing validates the id and deletes the invitation only while its
 * claimed_at value is still empty, so an invitation that already produced a real
 * account can never be removed by mistake through this route; Row-Level Security
 * additionally restricts invitations to the owner. The output is JSON { deleted:
 * true }, or a 404 error if there was no matching unused invitation. Only the
 * owner can reach this route because requireApiUser checks the role before any
 * query runs.
 */
import { ApiError, ok, readIdParam, requireApiUser, route, unwrap } from "@/lib/api";

type Context = { params: Promise<{ id: string }> };

export const DELETE = route(async (_request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner"]);

  const deleted = unwrap(await supabase.from("account_invites").delete().eq("id", id).is("claimed_at", null).select("id"));
  if (!deleted || deleted.length === 0) throw new ApiError(404, "No unused invitation with that id.");
  return ok({ deleted: true });
});
