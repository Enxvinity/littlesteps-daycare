/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/programs/[id]/route.ts
 *
 * Description:
 * This REST endpoint updates or deletes one program identified by the id in the
 * URL. Inputs are a PUT request containing the complete program form (the same
 * shape used to create a program) or a DELETE request, both from a signed-in
 * owner. Processing validates the data, converts the fee to cents, and replaces
 * the stored values; for deletion, the database refuses to remove a program that
 * still has children or applications, and that refusal is returned as a friendly
 * 409 message suggesting the owner hide the program instead. Outputs are JSON:
 * the updated ProgramRow for PUT and { deleted: true } for DELETE. Only the
 * owner can call either method. Every change is validated with the same Zod
 * schema used when a program is created.
 */
import { ApiError, ok, readIdParam, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { programToRow } from "@/lib/mappers";
import { programSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

// ---- PUT: replace program details ----
export const PUT = route(async (request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner"]);
  const input = await readJson(request, programSchema);

  const updated = unwrap(await supabase.from("programs").update(programToRow(input)).eq("id", id).select("*").maybeSingle());
  if (!updated) throw new ApiError(404, "Program not found.");
  return ok(updated);
});

// ---- DELETE: only possible when nothing references the program ----
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const id = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner"]);

  const result = await supabase.from("programs").delete().eq("id", id).select("id");
  if (result.error?.code === "23503") {
    throw new ApiError(409, "This program has children or applications. Hide it (set inactive) instead of deleting it.");
  }
  const deleted = unwrap(result);
  if (!deleted || deleted.length === 0) throw new ApiError(404, "Program not found.");
  return ok({ deleted: true });
});
