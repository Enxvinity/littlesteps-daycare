/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/public-data.ts
 *
 * Description:
 * This module contains the server-side functions that load public website
 * content: active programs with live availability, published FAQs, and the
 * centre's contact settings. Its inputs are calls from public pages, the site
 * footer, and the public GET API routes; none of them need a signed-in user.
 * Processing runs the independent database queries concurrently with
 * Promise.all, merges each program with its open-spot counts from the
 * program_availability database function, and sorts everything for display.
 * The outputs are plain typed arrays and objects that both Server Components
 * (for fast first paint) and REST endpoints (for client components) can use.
 */
import "server-only";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { FaqRow, ProgramAvailability, ProgramRow, SiteSettingsRow } from "@/types/database";

export type ProgramWithAvailability = ProgramRow & {
  availability: Pick<ProgramAvailability, "open_spots" | "waitlist_count" | "enrolled_count"> | null;
};

// ---- Programs + availability (two queries in parallel) ----
export async function getPublicPrograms(): Promise<ProgramWithAvailability[]> {
  const supabase = createSupabasePublicClient();

  const [programsResult, availabilityResult] = await Promise.all([
    supabase.from("programs").select("*").eq("is_active", true).order("sort_order"),
    supabase.rpc("program_availability"),
  ]);

  if (programsResult.error) throw programsResult.error;
  if (availabilityResult.error) throw availabilityResult.error;

  const availability = (availabilityResult.data ?? []) as ProgramAvailability[];
  return (programsResult.data as ProgramRow[]).map((program) => {
    const match = availability.find((row) => row.program_id === program.id);
    return {
      ...program,
      availability: match
        ? { open_spots: match.open_spots, waitlist_count: match.waitlist_count, enrolled_count: match.enrolled_count }
        : null,
    };
  });
}

// ---- FAQs ----
export async function getPublicFaqs(): Promise<FaqRow[]> {
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase.from("faqs").select("*").eq("is_published", true).order("sort_order");
  if (error) throw error;
  return data as FaqRow[];
}

// ---- Site settings (single row) ----
export async function getSiteSettings(): Promise<SiteSettingsRow | null> {
  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw error;
  return (data as SiteSettingsRow | null) ?? null;
}
