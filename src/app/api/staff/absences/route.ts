/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/staff/absences/route.ts
 *
 * Description:
 * This REST endpoint lists absence and early-pickup notices that parents have
 * submitted, for staff and the owner. Its input is a GET request with an
 * optional ?from= date (defaults to today in Calgary). Processing confirms the
 * caller is staff or the owner, then loads every notice from that date onward
 * together with the child's name and the submitting parent's name in one joined
 * query, ordered by date and with unacknowledged notices first. The output is
 * JSON shaped as { data: AbsenceWithChild[] } for the staff notices screen.
 */
import { ok, readQuery, requireApiUser, route, unwrap } from "@/lib/api";
import { calgaryToday } from "@/lib/format";
import { absenceQuerySchema } from "@/lib/validation";
import type { AbsenceWithChild } from "@/types/api";

type Raw = Omit<AbsenceWithChild, "parent_name"> & { parent: { full_name: string } | null };

export const GET = route(async (request: Request) => {
  const { supabase } = await requireApiUser(["owner", "staff"]);
  const { from } = readQuery(request, absenceQuerySchema);

  const rows = unwrap(
    await supabase
      .from("absence_notices")
      .select("*, child:children(id, first_name, last_name), parent:profiles!absence_notices_parent_id_fkey(full_name)")
      .gte("notice_date", from ?? calgaryToday())
      .order("notice_date")
      .order("acknowledged")
      .limit(200),
  ) as unknown as Raw[];

  return ok(rows.map(({ parent, ...rest }) => ({ ...rest, parent_name: parent?.full_name ?? null })));
});
