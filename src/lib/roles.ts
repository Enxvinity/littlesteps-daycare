/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/roles.ts
 *
 * Description:
 * This module is the single source of truth for which role may open which part
 * of the LittleSteps application. Its inputs are a user role (owner, staff, or
 * parent) and, for the access check, a URL path such as /admin/waitlist.
 * Processing matches the path against the protected route prefixes and compares
 * the user's role with the roles allowed for that prefix; it also maps each role
 * to the home page it should land on after signing in. The outputs are plain
 * values (an allowed-roles list, a boolean decision, or a home path) shared by
 * the request proxy, server layouts, and the login page so all three layers of
 * access control always agree.
 */
import type { UserRole } from "@/types/database";

// ---- Protected areas and who may enter them ----
export const PROTECTED_AREAS: { prefix: string; roles: UserRole[] }[] = [
  { prefix: "/admin", roles: ["owner"] },
  { prefix: "/staff", roles: ["owner", "staff"] },
  { prefix: "/portal", roles: ["parent"] },
];

// ---- Landing page per role ----
export const ROLE_HOME: Record<UserRole, string> = {
  owner: "/admin",
  staff: "/staff",
  parent: "/portal",
};

export const ROLE_LABEL: Record<UserRole, string> = {
  owner: "Owner",
  staff: "Educator",
  parent: "Parent",
};

// Returns the roles allowed for a path, or null if the path is public.
export function rolesForPath(pathname: string): UserRole[] | null {
  const area = PROTECTED_AREAS.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  return area ? area.roles : null;
}

export function canAccessPath(role: UserRole | null, pathname: string): boolean {
  const allowed = rolesForPath(pathname);
  if (!allowed) return true;
  return role !== null && allowed.includes(role);
}

// Only allow same-site relative redirects after login (prevents open redirects).
export function safeRedirectPath(candidate: string | null | undefined, role: UserRole): string {
  if (candidate && candidate.startsWith("/") && !candidate.startsWith("//") && canAccessPath(role, candidate)) {
    return candidate;
  }
  return ROLE_HOME[role];
}
