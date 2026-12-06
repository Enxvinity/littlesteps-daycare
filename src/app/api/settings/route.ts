/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/settings/route.ts
 *
 * Description:
 * This public REST endpoint returns the centre's contact settings: name,
 * address, phone, email, operating hours, and licensing note. Its input is an
 * anonymous GET request with no parameters. Processing reads the single
 * site_settings row with the anonymous Supabase role and returns a 404 error
 * if the owner has not configured it yet, with short public caching allowed.
 * The output is JSON shaped as { data: SiteSettingsRow } for the contact page,
 * map embed, and any component that needs the centre's details.
 */
import { ApiError, ok, route } from "@/lib/api";
import { getSiteSettings } from "@/lib/public-data";

export const GET = route(async () => {
  const settings = await getSiteSettings();
  if (!settings) throw new ApiError(404, "Centre settings have not been set up yet.");
  const response = ok(settings);
  response.headers.set("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  return response;
});
