/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/auth/signout/route.ts
 *
 * Description:
 * This route handler signs the current user out of LittleSteps. Its input is a
 * POST request sent by the "Sign out" button in the portal layout, carrying the
 * user's Supabase session cookies. Processing creates a per-request Supabase
 * server client and calls auth.signOut, which revokes the session and clears
 * the auth cookies; only POST is accepted so a stray link or image can never
 * log someone out. The output is a 303 redirect to the sign-in page with the
 * session removed.
 */
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  // ---- End the session ----
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  // ---- Back to the sign-in page ----
  return NextResponse.redirect(new URL("/login", request.url), { status: 303 });
}
