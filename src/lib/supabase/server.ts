/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/supabase/server.ts
 *
 * Description:
 * This module creates a Supabase client for server code: Server Components,
 * layouts, and REST API route handlers. Its inputs are the public Supabase
 * settings and the incoming request's cookies, read through Next.js's cookies()
 * API. Processing creates a brand-new client for every request, so no user's
 * session or data is ever shared between two people using the app at the same
 * time, and lets Supabase refresh session cookies when it is allowed to write
 * them. The output is a client whose database queries run as the signed-in user,
 * which means the Row-Level Security policies in PostgreSQL decide exactly what
 * that user can see or change. API routes and Server Components call this helper
 * at the start of every request.
 */
import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getPublicEnv } from "@/lib/env";

export async function createSupabaseServerClient() {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv();
  // ---- Read this request's cookies ----
  const cookieStore = await cookies();

  // ---- New client per request (never shared between users) ----
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        // Server Components cannot write cookies; the proxy refreshes them instead.
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Ignored on purpose: called from a Server Component.
        }
      },
    },
  });
}
