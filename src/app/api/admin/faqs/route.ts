/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/faqs/route.ts
 *
 * Description:
 * This REST endpoint lets the owner list all FAQs (published and hidden) and add
 * new ones. Inputs are a GET request, or a POST request with a JSON body holding
 * the question, answer, sort order, and published flag. Processing checks that
 * the caller is the owner, validates the body with Zod so empty or overly long
 * text is rejected with field-level messages, and inserts the row through the
 * owner's Supabase session so Row-Level Security confirms the role a second
 * time. Outputs are JSON: { data: FaqRow[] } for GET and the created FaqRow
 * (status 201) for POST. Validation errors come back as a 400 response that
 * lists the problem for each field.
 */
import { ok, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { faqToRow } from "@/lib/mappers";
import { faqSchema } from "@/lib/validation";

// ---- GET: all FAQs ----
export const GET = route(async () => {
  const { supabase } = await requireApiUser(["owner"]);
  const faqs = unwrap(await supabase.from("faqs").select("*").order("sort_order"));
  return ok(faqs);
});

// ---- POST: add an FAQ ----
export const POST = route(async (request: Request) => {
  const { supabase } = await requireApiUser(["owner"]);
  const input = await readJson(request, faqSchema);
  const created = unwrap(await supabase.from("faqs").insert(faqToRow(input)).select("*").single());
  return ok(created, 201);
});
