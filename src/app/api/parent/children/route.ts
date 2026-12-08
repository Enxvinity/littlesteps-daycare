/**
 * Author: Millie Julianne Padua
 * Date: December 5, 2026
 * File: src/app/api/parent/children/route.ts
 *
 * Description:
 * This REST endpoint returns the children linked to the signed-in parent. Its
 * input is a GET request from a signed-in parent; other roles receive a 403
 * error. Processing queries parent_children joined to children and programs for
 * the current user only, and Row-Level Security gives a second guarantee that a
 * parent can never see another family's child. Withdrawn children are skipped
 * and each row is converted to the camelCase ParentChild shape from
 * src/contracts/parent-api.ts. The output is JSON { data: ParentChild[] } used
 * by the portal's child switcher and the absence form.
 */
import { ok, requireApiUser, route, unwrap } from "@/lib/api";
import type { ParentChild } from "@/contracts/parent-api";

// What one row looks like after the join
type ParentChildRow = {
  relationship: string;
  child: {
    id: string;
    first_name: string;
    last_name: string;
    date_of_birth: string;
    allergies: string | null;
    status: string;
    program: { name: string } | null;
  } | null;
};

// ---- GET /api/parent/children ----
export const GET = route(async () => {
  // ---- 1. Only parents may call this ----
  const { supabase, user } = await requireApiUser(["parent"]);

  // ---- 2. Load this parent's links, with each child's details and program name ----
  const rows = unwrap(
    await supabase
      .from("parent_children")
      .select(
        "relationship, child:children(id, first_name, last_name, date_of_birth, allergies, status, program:programs(name))"
      )
      .eq("parent_id", user.id)
  ) as unknown as ParentChildRow[];

  // ---- 3. Skip withdrawn children and convert to camelCase ----
  const children: ParentChild[] = [];
  for (const row of rows) {
    const child = row.child;
    if (!child || child.status === "withdrawn") continue;

    children.push({
      id: child.id,
      firstName: child.first_name,
      lastName: child.last_name,
      dateOfBirth: child.date_of_birth,
      programName: child.program?.name ?? "",
      allergies: child.allergies,
      relationship: row.relationship,
    });
  }

  // ---- 4. Send them back ----
  return ok(children);
});
