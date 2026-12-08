/**
 * Author: Millie Julianne Padua
 * Date: December 5, 2026
 * File: src/app/api/parent/reports/route.ts
 *
 * Description:
 * This REST endpoint will return recent daily reports for the signed-in
 * parent's children. Its input is a GET request with optional ?childId= and
 * ?limit= query parameters, validated by parentReportsQuerySchema. Processing
 * will confirm the parent role, load daily_reports newest first with the child's
 * name and the educator's name, and filter by child when one is selected; Row-
 * Level Security already limits rows to the parent's own children. The output
 * will be JSON { data: ParentReport[] } for the portal's daily feed. Until
 * implemented it returns 501 Not Implemented.
 */
import { ok, readQuery, requireApiUser, route, unwrap } from "@/lib/api";
import { REPORT_SELECT } from "@/lib/reports";
import { parentReportsQuerySchema, type ParentReport } from "@/contracts/parent-api";
import { DailyReportRow } from "@/types/database";

// This is what one row looks like after the REPORT_SELECT join
type ReportRowWithNames = DailyReportRow & {
  child: {first_name: string; last_name: string};
  author: {full_name: string} | null;
};

// GET api/parent/reports?childId=&limit=
export const GET = route(async (request: Request) => {
  
  //1. Only parents may call this
  const { supabase } = await requireApiUser(["parent"]);

  //2. Read the optional filters from the url (limit defaults to 14)
  const searchParams = new URL(request.url).searchParams;
  const { childId, limit } = parentReportsQuerySchema.parse(Object.fromEntries(searchParams)
);

  //3. Newest reports first; RLS already limits rows to this parent's children
  let query = supabase
    .from("daily_reports")
    .select(REPORT_SELECT)
    .order("report_date", { ascending: false })
    .limit(limit);

  if (childId) {
    query = query.eq("child_id", childId);
  }

  const rows = unwrap(await query) as ReportRowWithNames[];

  //4. Add childName and authorName, drop the nested objects
  const reports: ParentReport[] = rows.map((row) => {
    const { child, author, ...report } = row;
    return {
      ...report,
      childName: `${ child.first_name} ${child.last_name}`,
      authorName: author?.full_name ?? null,
    };
  });

  //5. Send them back

  return ok(reports);
});
