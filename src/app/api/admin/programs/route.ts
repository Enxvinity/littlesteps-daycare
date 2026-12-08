/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/programs/route.ts
 *
 * Description:
 * This REST endpoint lets the owner list every program (including hidden ones)
 * and add new programs. Inputs are a GET request, or a POST request whose JSON
 * body holds the program's slug, name, age range, schedule, monthly fee in
 * dollars, capacity, ratio, description, included items, sort order, and active
 * flag. Processing checks the owner role, validates the body with Zod, converts
 * the fee to cents, and inserts the row; the database's unique slug constraint
 * turns a duplicate into a clear 409 error. Outputs are JSON: { data:
 * ProgramRow[] } for GET and the created ProgramRow (status 201) for POST.
 * Inactive programs stay in this owner list so they can be edited and shown
 * again later.
 */
import { ok, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { programToRow } from "@/lib/mappers";
import { programSchema } from "@/lib/validation";

// ---- GET: all programs for the owner ----
export const GET = route(async () => {
  const { supabase } = await requireApiUser(["owner"]);
  const programs = unwrap(await supabase.from("programs").select("*").order("sort_order"));
  return ok(programs);
});

// ---- POST: create a program ----
export const POST = route(async (request: Request) => {
  const { supabase } = await requireApiUser(["owner"]);
  const input = await readJson(request, programSchema);
  const created = unwrap(await supabase.from("programs").insert(programToRow(input)).select("*").single());
  return ok(created, 201);
});
