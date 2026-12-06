/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/children/route.ts
 *
 * Description:
 * This REST endpoint returns the roster of currently enrolled children for staff
 * and the owner. Its input is a GET request from a signed-in educator or owner;
 * parents and visitors are refused. Processing loads every child whose status is
 * enrolled together with their program name in one joined query, sorted by first
 * name, so the daily report form and the account-linking screen can offer a
 * child picker. The output is JSON shaped as { data: ChildListItem[] } with each
 * child's id, name, birth date, allergies, and program name.
 */
import { ok, requireApiUser, route, unwrap } from "@/lib/api";
import type { ChildListItem } from "@/types/api";

export const GET = route(async () => {
  const { supabase } = await requireApiUser(["owner", "staff"]);

  const rows = unwrap(
    await supabase
      .from("children")
      .select("id, first_name, last_name, date_of_birth, allergies, program_id, status, program:programs(name)")
      .eq("status", "enrolled")
      .order("first_name"),
  ) as unknown as (Omit<ChildListItem, "program_name"> & { program: { name: string } | null })[];

  const children: ChildListItem[] = rows.map(({ program, ...child }) => ({ ...child, program_name: program?.name ?? "" }));
  return ok(children);
});
