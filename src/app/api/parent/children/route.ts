/**
 * Author: [TEAMMATE PLACEHOLDER — Track B: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/api/parent/children/route.ts
 *
 * Description:
 * This REST endpoint will return the children linked to the signed-in parent.
 * Its input is a GET request from a signed-in parent; other roles receive 403.
 * Processing will query parent_children joined to children and programs for the
 * current user only, relying on Row-Level Security as a second guarantee that a
 * parent can never see another family's child, and map each row to the
 * ParentChild shape in src/contracts/parent-api.ts. The output will be JSON
 * { data: ParentChild[] } used by the portal's child switcher. Until implemented
 * it returns 501 Not Implemented.
 */
import { notImplemented, route } from "@/lib/api";

// TODO (Track B): implement GET /api/parent/children
//   1. const { supabase, user } = await requireApiUser(["parent"]);
//   2. Query: supabase.from("parent_children")
//        .select("relationship, child:children(id, first_name, last_name, date_of_birth, allergies, status, program:programs(name))")
//        .eq("parent_id", user.id)
//   3. unwrap(...) the result, skip children whose status is "withdrawn", and map to ParentChild (camelCase).
//   4. return ok(children);
//   5. Test as parent@parent.com: you should get exactly Ava and Noah Thompson.
export const GET = route(async () => {
  return notImplemented("Parent children list");
});
