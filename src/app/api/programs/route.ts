/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/programs/route.ts
 *
 * Description:
 * This public REST endpoint returns the list of active LittleSteps programs.
 * Its input is a GET request from any visitor; no sign-in or body is required.
 * Processing calls the shared public data helper, which runs the programs query
 * and the program_availability database function in parallel, then merges them
 * so each program carries its live open-spot and waitlist counts. Responses can
 * be cached briefly by browsers and CDNs because the content is public. The
 * output is JSON shaped as { data: ProgramWithAvailability[] } for the
 * Programs & Fees page and the enrollment form's program picker.
 */
import { ok, route } from "@/lib/api";
import { getPublicPrograms } from "@/lib/public-data";

export const GET = route(async () => {
  const programs = await getPublicPrograms();
  const response = ok(programs);
  response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
  return response;
});
