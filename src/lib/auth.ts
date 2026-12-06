/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/auth.ts
 *
 * Description:
 * This module is the server-side data access layer for "who is signed in?".
 * Its inputs are the current request's Supabase session cookies and, for the
 * guard function, the list of roles allowed to view a page. Processing asks
 * Supabase Auth to validate the session token (getUser contacts the Auth server
 * rather than trusting the cookie), loads the matching profile row to find the
 * user's role and name, and caches the result for the rest of the request so
 * layouts and pages do not repeat the lookup. The outputs are a small
 * CurrentUser object (or null for visitors) and a requireRole guard that
 * redirects anyone without the right role before a protected page renders.
 */
import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ROLE_HOME } from "@/lib/roles";
import type { UserRole } from "@/types/database";

export type CurrentUser = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
};

// ---- Read the signed-in user once per request ----
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) return null;

  return {
    id: user.id,
    email: profile.email as string,
    fullName: profile.full_name as string,
    role: profile.role as UserRole,
  };
});

// ---- Page guard: redirect unless the user has one of the allowed roles ----
export async function requireRole(allowed: UserRole[]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!allowed.includes(user.role)) {
    redirect(ROLE_HOME[user.role]);
  }
  return user;
}
