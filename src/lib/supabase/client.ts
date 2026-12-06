/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/supabase/client.ts
 *
 * Description:
 * This module creates the Supabase client used inside browser (client) components.
 * Its inputs are the public Supabase URL and publishable key from the environment
 * plus the session cookies the browser already holds. Processing builds a
 * cookie-aware client with @supabase/ssr, so signing in or out in the browser
 * updates the same cookies that the server and the request proxy read on the
 * next request. The output is a ready-to-use Supabase client; it is only used
 * for authentication actions (sign in, sign up, sign out), because all data
 * reads and writes go through the app's own REST API routes.
 */
import { createBrowserClient } from "@supabase/ssr";
import { getPublicEnv } from "@/lib/env";

export function createSupabaseBrowserClient() {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv();
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
