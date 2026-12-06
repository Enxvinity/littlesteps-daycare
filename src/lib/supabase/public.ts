/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/supabase/public.ts
 *
 * Description:
 * This module creates a cookie-free Supabase client for reading public content
 * such as programs, fees, FAQs, and the centre's contact details. Its inputs are
 * only the public Supabase URL and publishable key; it deliberately ignores any
 * signed-in session. Processing makes every query run with the anonymous role,
 * so Row-Level Security limits results to content meant for the whole internet,
 * and because no cookies are read, Next.js is free to cache and re-use the
 * rendered public pages for many visitors at once. The output is a lightweight
 * read-only client used by the public data helpers and public GET API routes.
 */
import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getPublicEnv } from "@/lib/env";

export function createSupabasePublicClient() {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv();
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
