/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/env.ts
 *
 * Description:
 * This module reads and checks the environment variables that connect the app to
 * Supabase. Its inputs are NEXT_PUBLIC_SUPABASE_URL and
 * NEXT_PUBLIC_SUPABASE_ANON_KEY (safe to expose to browsers) and the optional,
 * server-only SUPABASE_SERVICE_ROLE_KEY, all loaded from .env.local or the
 * hosting provider. Processing verifies that the required public values exist
 * and throws a clear, human-readable error if they are missing, instead of
 * letting Supabase fail later with a confusing message. The output is a small
 * typed object of public settings plus a helper that returns the service-role
 * key only when it has been configured.
 */

// ---- Public settings (bundled into browser code) ----
// These must be referenced with their full names so Next.js can inline them.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function getPublicEnv(): { supabaseUrl: string; supabaseAnonKey: string } {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing Supabase settings. Copy .env.example to .env.local and fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return { supabaseUrl, supabaseAnonKey };
}

// ---- Server-only secret ----
// Returns null when the key is not set so features that need it can explain why.
export function getServiceRoleKey(): string | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return key && key.trim().length > 0 ? key.trim() : null;
}
