/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/proxy.ts
 *
 * Description:
 * This file is the Next.js request proxy (formerly called middleware) that runs
 * before every page request. Its inputs are the incoming request's URL and the
 * Supabase session cookies sent by the browser. Processing skips public pages
 * entirely so they stay fast; for protected areas (/admin, /staff, /portal) and
 * the sign-in pages it refreshes the Supabase session so tokens never silently
 * expire, confirms that a user is signed in and looks up that user's
 * role to decide whether they may enter; signed-in users who visit /login are
 * sent straight to their own dashboard. The output is either the normal
 * response (with refreshed cookies) or a redirect to the login page or the
 * user's home page. Server layouts and API routes repeat these checks, so this
 * is the first of several layers rather than the only guard.
 */
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getPublicEnv } from "@/lib/env";
import { ROLE_HOME, canAccessPath, rolesForPath } from "@/lib/roles";
import type { UserRole } from "@/types/database";

export async function proxy(request: NextRequest) {
  // ---- Public pages need no session work (keeps them fast and cacheable) ----
  const { pathname, search } = request.nextUrl;
  const needsRole = rolesForPath(pathname) !== null;
  const isAuthPage = pathname === "/login" || pathname === "/activate";

  if (!needsRole && !isAuthPage) {
    return NextResponse.next({ request });
  }

  // ---- Create a response we can attach refreshed cookies to ----
  let response = NextResponse.next({ request });
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv();

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // ---- Refresh the session and identify the user ----
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // ---- Not signed in: protected pages go to /login ----
  if (!user) {
    if (isAuthPage) return response;
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  // ---- Signed in: check the role stored in profiles ----
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  const role = (profile?.role ?? null) as UserRole | null;

  if (!role) {
    // Auth user without a profile should never happen; treat as signed out.
    return isAuthPage ? response : NextResponse.redirect(new URL("/login", request.url));
  }

  if (isAuthPage) {
    return NextResponse.redirect(new URL(ROLE_HOME[role], request.url));
  }

  if (!canAccessPath(role, pathname)) {
    return NextResponse.redirect(new URL(ROLE_HOME[role], request.url));
  }

  return response;
}

// ---- Run on pages only (skip static files, images, and API routes) ----
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|icon.svg|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
