/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/overview/route.ts
 *
 * Description:
 * This REST endpoint powers the owner dashboard's at-a-glance tiles. Its input
 * is a GET request from a signed-in owner; anyone else receives 401 or 403.
 * Processing fires seven independent database queries at the same time with
 * Promise.all (pending applications, waitlist size, enrolled children, today's
 * check-ins, unread messages, upcoming absence notices, and per-program
 * availability), so the response time is roughly that of the slowest single
 * query instead of all of them added together. The output is JSON shaped as
 * { data: OverviewStats } with headline counts and a capacity row per program.
 */
import { ok, requireApiUser, route, unwrap } from "@/lib/api";
import { calgaryToday } from "@/lib/format";
import type { OverviewStats } from "@/types/api";
import type { ProgramAvailability, ProgramRow } from "@/types/database";

export const GET = route(async () => {
  const { supabase } = await requireApiUser(["owner"]);
  const today = calgaryToday();

  // ---- Run all counts concurrently ----
  const [pending, waitlist, enrolled, checkedIn, unread, absences, programs, availability] = await Promise.all([
    supabase.from("enrollment_applications").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("waitlist_entries").select("id", { count: "exact", head: true }),
    supabase.from("children").select("id", { count: "exact", head: true }).eq("status", "enrolled"),
    supabase.from("attendance").select("id", { count: "exact", head: true }).eq("attendance_date", today).not("check_in_at", "is", null),
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("is_read", false),
    supabase.from("absence_notices").select("id", { count: "exact", head: true }).gte("notice_date", today),
    supabase.from("programs").select("id, name, sort_order").eq("is_active", true).order("sort_order"),
    supabase.rpc("program_availability"),
  ]);

  for (const result of [pending, waitlist, enrolled, checkedIn, unread, absences, programs, availability]) {
    if (result.error) throw result.error;
  }

  // ---- Merge program names with availability numbers ----
  const availabilityRows = unwrap(availability) as ProgramAvailability[];
  const programRows = unwrap(programs) as Pick<ProgramRow, "id" | "name">[];

  const stats: OverviewStats = {
    pendingApplications: pending.count ?? 0,
    waitlistTotal: waitlist.count ?? 0,
    enrolledChildren: enrolled.count ?? 0,
    checkedInToday: checkedIn.count ?? 0,
    unreadMessages: unread.count ?? 0,
    upcomingAbsences: absences.count ?? 0,
    programs: programRows.map((program) => {
      const row = availabilityRows.find((item) => item.program_id === program.id);
      return {
        id: program.id,
        name: program.name,
        capacity: row?.capacity ?? 0,
        enrolled: row?.enrolled_count ?? 0,
        pending: row?.pending_count ?? 0,
        waitlist: row?.waitlist_count ?? 0,
        openSpots: row?.open_spots ?? 0,
      };
    }),
  };

  return ok(stats);
});
