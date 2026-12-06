/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/settings/route.ts
 *
 * Description:
 * This REST endpoint lets the owner read and update the centre's contact
 * settings shown across the public website. Inputs are a GET request, or a PUT
 * request with the complete settings form: centre name, phone, email, street
 * address, city, province, postal code, hours, and licensing note. Processing
 * confirms the owner role, validates every field with Zod, and updates the single
 * settings row (id 1) through the owner's Supabase session, after which the
 * footer and Contact page show the new values on their next refresh. Outputs are
 * JSON containing the current or updated SiteSettingsRow.
 */
import { ApiError, ok, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { settingsToRow } from "@/lib/mappers";
import { settingsSchema } from "@/lib/validation";

// ---- GET: current settings ----
export const GET = route(async () => {
  const { supabase } = await requireApiUser(["owner"]);
  const settings = unwrap(await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle());
  if (!settings) throw new ApiError(404, "Centre settings have not been set up yet.");
  return ok(settings);
});

// ---- PUT: replace settings ----
export const PUT = route(async (request: Request) => {
  const { supabase } = await requireApiUser(["owner"]);
  const input = await readJson(request, settingsSchema);
  const updated = unwrap(await supabase.from("site_settings").update(settingsToRow(input)).eq("id", 1).select("*").maybeSingle());
  if (!updated) throw new ApiError(404, "Centre settings have not been set up yet.");
  return ok(updated);
});
