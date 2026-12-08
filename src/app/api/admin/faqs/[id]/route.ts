/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/faqs/[id]/route.ts
 *
 * Description:
 * This REST endpoint edits or deletes one FAQ identified by the id in the URL.
 * Inputs are a PUT request with the full FAQ form (question, answer, sort order,
 * published flag) or a DELETE request, both from a signed-in owner. Processing
 * validates the id and body, then updates or removes the row through the owner's
 * Supabase session; if no row matches, a 404 error explains that the FAQ no
 * longer exists (for example if another tab already deleted it). Outputs are
 * JSON: the updated FaqRow for PUT and { deleted: true } for DELETE. Only the
 * owner may call either method. Validation errors are returned per field so the
 * editor can show them under each input.
 */
import { ApiError, ok, readIdParam, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { faqToRow } from "@/lib/mappers";
import { faqSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

// ---- PUT: update an FAQ ----
export const PUT = route(async (request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner"]);
  const input = await readJson(request, faqSchema);

  const updated = unwrap(await supabase.from("faqs").update(faqToRow(input)).eq("id", id).select("*").maybeSingle());
  if (!updated) throw new ApiError(404, "FAQ not found.");
  return ok(updated);
});

// ---- DELETE: remove an FAQ ----
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner"]);

  const deleted = unwrap(await supabase.from("faqs").delete().eq("id", id).select("id"));
  if (!deleted || deleted.length === 0) throw new ApiError(404, "FAQ not found.");
  return ok({ deleted: true });
});
