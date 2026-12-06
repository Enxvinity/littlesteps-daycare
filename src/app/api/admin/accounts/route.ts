/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/accounts/route.ts
 *
 * Description:
 * This REST endpoint lets the owner list and create staff and parent accounts.
 * Inputs are a GET request, or a POST request whose JSON body contains a mode
 * ("invite" or "create"), email, full name, role, the children to link for
 * parents, and a temporary password when creating the login directly.
 * Processing for GET loads profiles, parent-child links, unclaimed invitations,
 * and enrolled children concurrently. Processing for POST first records an
 * invitation (which is what allows sign-up at all), then either stops so the
 * person can register themselves at /activate, or registers the user through
 * Supabase Auth's admin API with the server-only service-role key; the database
 * trigger then creates the profile with the invited role and links the
 * children. If direct creation fails the invitation is removed again. Outputs
 * are JSON: { data: AccountsPayload } for GET and the created invite or user
 * summary for POST.
 */
import { ApiError, ok, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { getServiceRoleKey } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createAccountSchema } from "@/lib/validation";
import type { AccountsPayload, AccountWithChildren } from "@/types/api";
import type { AccountInviteRow, ProfileRow, UserRole } from "@/types/database";

// ---- GET: everything the accounts screen needs, loaded in parallel ----
export const GET = route(async () => {
  const { supabase } = await requireApiUser(["owner"]);

  const [profilesResult, linksResult, invitesResult, childrenResult] = await Promise.all([
    supabase.from("profiles").select("*").order("role").order("full_name"),
    supabase.from("parent_children").select("parent_id, relationship, child:children(id, first_name, last_name)"),
    supabase.from("account_invites").select("*").is("claimed_at", null).order("created_at", { ascending: false }),
    supabase
      .from("children")
      .select("id, first_name, last_name, date_of_birth, allergies, program_id, status, program:programs(name)")
      .eq("status", "enrolled")
      .order("first_name"),
  ]);

  const profiles = unwrap(profilesResult) as ProfileRow[];
  const links = unwrap(linksResult) as unknown as {
    parent_id: string;
    relationship: string;
    child: { id: string; first_name: string; last_name: string } | null;
  }[];
  const children = unwrap(childrenResult) as unknown as (AccountsPayload["children"][number] & { program: { name: string } | null })[];

  const accounts: AccountWithChildren[] = profiles.map((profile) => ({
    ...profile,
    children: links
      .filter((link) => link.parent_id === profile.id && link.child)
      .map((link) => ({ id: link.child!.id, name: `${link.child!.first_name} ${link.child!.last_name}`, relationship: link.relationship })),
  }));

  const payload: AccountsPayload = {
    accounts,
    pendingInvites: unwrap(invitesResult) as AccountInviteRow[],
    children: children.map(({ program, ...child }) => ({ ...child, program_name: program?.name ?? "" })),
    serviceRoleConfigured: getServiceRoleKey() !== null,
  };

  return ok(payload);
});

// ---- POST: invite or directly create a staff/parent account ----
export const POST = route(async (request: Request) => {
  const { supabase, user } = await requireApiUser(["owner"]);
  const input = await readJson(request, createAccountSchema);
  const role = input.role as UserRole;
  const childIds = role === "parent" ? input.childIds : [];

  // Make sure linked children really exist before inviting.
  if (childIds.length > 0) {
    const found = unwrap(await supabase.from("children").select("id").in("id", childIds)) as { id: string }[];
    if (found.length !== childIds.length) throw new ApiError(400, "One or more selected children could not be found.");
  }

  // Direct creation needs the service-role key; check before writing anything.
  const admin = input.mode === "create" ? createSupabaseAdminClient() : null;
  if (input.mode === "create" && !admin) {
    throw new ApiError(
      503,
      "Direct account creation needs SUPABASE_SERVICE_ROLE_KEY in .env.local. You can still send an invitation and the person can sign up at /activate.",
    );
  }

  // ---- Step 1: record the invitation (unique email enforced by the database) ----
  const invite = unwrap(
    await supabase
      .from("account_invites")
      .insert({ email: input.email, full_name: input.fullName, role, child_ids: childIds, invited_by: user.id })
      .select("*")
      .single(),
  ) as AccountInviteRow;

  if (input.mode === "invite") {
    return ok({ mode: "invite", invite }, 201);
  }

  // ---- Step 2: register the login through Supabase Auth's admin API ----
  const { data, error } = await admin!.auth.admin.createUser({
    email: input.email,
    password: input.password!,
    email_confirm: true,
    user_metadata: { full_name: input.fullName },
  });

  if (error || !data.user) {
    // Roll back the invitation so the owner can try again.
    await supabase.from("account_invites").delete().eq("id", invite.id);
    throw new ApiError(400, error?.message ?? "Supabase Auth could not create this user.");
  }

  return ok({ mode: "create", userId: data.user.id, email: input.email, role }, 201);
});
