/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/supabase/admin.ts
 *
 * Description:
 * This module creates a privileged Supabase client that uses the secret
 * service-role key and is only ever imported by server-side API routes. Its
 * inputs are the Supabase URL and the SUPABASE_SERVICE_ROLE_KEY environment
 * variable, which must never be sent to a browser. Processing checks that the
 * key exists, then builds a client with session persistence turned off so it
 * behaves like a trusted back-office tool rather than a logged-in user. The
 * output is either that admin client (used by the owner's "create account"
 * feature to register users through Supabase Auth's admin API) or null when the
 * key has not been configured, so callers can return a helpful error message.
 */
import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getPublicEnv, getServiceRoleKey } from "@/lib/env";

export function createSupabaseAdminClient() {
  const serviceRoleKey = getServiceRoleKey();
  if (!serviceRoleKey) {
    return null;
  }

  const { supabaseUrl } = getPublicEnv();
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
