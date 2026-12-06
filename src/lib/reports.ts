/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/reports.ts
 *
 * Description:
 * This module holds the shared query fragment and conversion helper for daily
 * reports, used by both report API route files. Its input is a raw report row
 * returned by Supabase with nested child and author objects from the joined
 * children and profiles tables. Processing flattens the nested author profile
 * into a simple author_name string while keeping the child summary, so every
 * screen receives the same compact shape whether it listed, created, or updated
 * a report. The outputs are the REPORT_SELECT string for queries and the
 * flattenReport function that returns a ReportWithChild object.
 */
import type { ReportWithChild } from "@/types/api";

export const REPORT_SELECT =
  "*, child:children(id, first_name, last_name), author:profiles!daily_reports_author_id_fkey(full_name)";

export type RawReport = Omit<ReportWithChild, "author_name"> & { author: { full_name: string } | null };

export function flattenReport({ author, ...rest }: RawReport): ReportWithChild {
  return { ...rest, author_name: author?.full_name ?? null };
}
