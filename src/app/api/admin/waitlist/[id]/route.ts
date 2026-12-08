/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/waitlist/[id]/route.ts
 *
 * Description:
 * This REST endpoint changes a single waitlist entry identified by the id in the
 * URL. Inputs are a PUT request with { position } to move the family to a new
 * place in line, or a DELETE request to remove them, both from a signed-in
 * owner. Processing validates the input and calls the move_waitlist_entry or
 * remove_from_waitlist PostgreSQL function; each locks every entry in that
 * program before renumbering, so two simultaneous reorders can never produce
 * duplicate or missing positions. The output is JSON confirming the change: {
 * moved: true, position } or { removed: true }. Positions outside the current
 * list are clamped to the first or last place. Only the owner can call either
 * method.
 */
import { ok, readIdParam, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { waitlistMoveSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

// ---- PUT: move to a new position ----
export const PUT = route(async (request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner"]);
  const { position } = await readJson(request, waitlistMoveSchema);

  unwrap(await supabase.rpc("move_waitlist_entry", { p_entry_id: id, p_new_position: position }));
  return ok({ moved: true, position });
});

// ---- DELETE: remove from waitlist (application marked declined) ----
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner"]);

  unwrap(await supabase.rpc("remove_from_waitlist", { p_entry_id: id }));
  return ok({ removed: true });
});
