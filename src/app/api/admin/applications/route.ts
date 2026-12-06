/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/applications/route.ts
 *
 * Description:
 * This REST endpoint lists enrollment applications for the owner's review
 * screen. Its input is a GET request from a signed-in owner with an optional
 * ?status= filter (pending, waitlisted, approved, declined, or all). Processing
 * validates the filter with Zod, then loads the matching applications together
 * with their program name and, for waitlisted families, their current waitlist
 * position in a single joined query, newest first. Row-Level Security also
 * blocks non-owners at the database level. The output is JSON shaped as
 * { data: ApplicationWithProgram[] }.
 */
import { ok, readQuery, requireApiUser, route, unwrap } from "@/lib/api";
import { applicationQuerySchema } from "@/lib/validation";
import type { ApplicationWithProgram } from "@/types/api";

export const GET = route(async (request: Request) => {
  const { supabase } = await requireApiUser(["owner"]);
  const { status } = readQuery(request, applicationQuerySchema);

  // ---- Build the query ----
  let query = supabase
    .from("enrollment_applications")
    .select("*, program:programs(id, name, slug), waitlist:waitlist_entries(position)")
    .order("created_at", { ascending: false })
    .limit(200);

  if (status !== "all") {
    query = query.eq("status", status);
  }

  // ---- Flatten the waitlist relation into a simple number ----
  const rows = unwrap(await query) as (Omit<ApplicationWithProgram, "waitlist_position"> & {
    waitlist: { position: number } | { position: number }[] | null;
  })[];

  const applications: ApplicationWithProgram[] = rows.map(({ waitlist, ...rest }) => {
    const entry = Array.isArray(waitlist) ? waitlist[0] : waitlist;
    return { ...rest, waitlist_position: entry?.position ?? null };
  });

  return ok(applications);
});
