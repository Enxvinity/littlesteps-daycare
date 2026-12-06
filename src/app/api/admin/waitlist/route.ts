/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/waitlist/route.ts
 *
 * Description:
 * This REST endpoint returns the full waitlist grouped by program for the
 * owner's waitlist manager. Its input is a GET request from a signed-in owner.
 * Processing loads active programs and all waitlist entries (with the related
 * application's child and guardian details) concurrently using Promise.all,
 * then groups the entries under their program in position order so the screen
 * can show a numbered queue per age group. The output is JSON shaped as
 * { data: WaitlistGroup[] }, including programs with an empty waitlist.
 */
import { ok, requireApiUser, route, unwrap } from "@/lib/api";
import type { WaitlistGroup } from "@/types/api";

type EntryRow = WaitlistGroup["entries"][number] & { program_id: string };

export const GET = route(async () => {
  const { supabase } = await requireApiUser(["owner"]);

  // ---- Load programs and entries in parallel ----
  const [programsResult, entriesResult] = await Promise.all([
    supabase.from("programs").select("id, name, slug, capacity").eq("is_active", true).order("sort_order"),
    supabase
      .from("waitlist_entries")
      .select(
        "id, position, program_id, application:enrollment_applications(id, child_first_name, child_last_name, child_date_of_birth, guardian_name, guardian_email, guardian_phone, preferred_start_date, created_at)",
      )
      .order("position"),
  ]);

  const programs = unwrap(programsResult) as WaitlistGroup["program"][];
  const entries = unwrap(entriesResult) as unknown as EntryRow[];

  // ---- Group by program ----
  const groups: WaitlistGroup[] = programs.map((program) => ({
    program,
    entries: entries
      .filter((entry) => entry.program_id === program.id)
      .map(({ id, position, application }) => ({ id, position, application })),
  }));

  return ok(groups);
});
