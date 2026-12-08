/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/accounts/[id]/route.ts
 *
 * Description:
 * This REST endpoint manages one existing user account, identified by the user
 * id in the URL. Inputs are a PATCH request with { childId, action, relationship
 * } to link or unlink a child from a parent account, or a DELETE request to
 * remove the account entirely, both from a signed-in owner. Processing confirms
 * the target account exists and is a parent before changing links (so staff
 * accounts can never gain access to a child's records), and for deletion uses
 * Supabase Auth's admin API with the service-role key, refusing to delete the
 * owner's own account. Database cascades then remove the profile and its links.
 * Outputs are JSON confirmations: { linked } / { unlinked } or { deleted: true
 * }. Every change is made through the owner's Supabase session or the server-
 * only admin client, never from the browser.
 */
import { ApiError, ok, readIdParam, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { linkChildrenSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

// ---- PATCH: link or unlink a child ----
export const PATCH = route(async (request: Request, { params }: Context) => {
  const parentId = await readIdParam(params);
  const { supabase } = await requireApiUser(["owner"]);
  const { childId, action, relationship } = await readJson(request, linkChildrenSchema);

  const profile = unwrap(await supabase.from("profiles").select("id, role").eq("id", parentId).maybeSingle()) as
    | { id: string; role: string }
    | null;
  if (!profile) throw new ApiError(404, "Account not found.");
  if (profile.role !== "parent") throw new ApiError(400, "Children can only be linked to parent accounts.");

  if (action === "link") {
    unwrap(
      await supabase
        .from("parent_children")
        .upsert({ parent_id: parentId, child_id: childId, relationship: relationship || "Parent" }, { onConflict: "parent_id,child_id", ignoreDuplicates: true }),
    );
    return ok({ linked: true });
  }

  unwrap(await supabase.from("parent_children").delete().eq("parent_id", parentId).eq("child_id", childId));
  return ok({ unlinked: true });
});

// ---- DELETE: remove a staff or parent login ----
export const DELETE = route(async (_request: Request, { params }: Context) => {
  const targetId = await readIdParam(params);
  const { supabase, user } = await requireApiUser(["owner"]);

  if (targetId === user.id) throw new ApiError(400, "You cannot delete your own owner account.");

  const profile = unwrap(await supabase.from("profiles").select("id, role, email").eq("id", targetId).maybeSingle()) as
    | { id: string; role: string; email: string }
    | null;
  if (!profile) throw new ApiError(404, "Account not found.");
  if (profile.role === "owner") throw new ApiError(400, "Owner accounts cannot be deleted here.");

  const admin = createSupabaseAdminClient();
  if (!admin) {
    throw new ApiError(503, "Deleting a login needs SUPABASE_SERVICE_ROLE_KEY in .env.local.");
  }

  const { error } = await admin.auth.admin.deleteUser(targetId);
  if (error) throw new ApiError(400, error.message);

  // Remove the used invitation so the email could be invited again later.
  await supabase.from("account_invites").delete().eq("email", profile.email);

  return ok({ deleted: true });
});
