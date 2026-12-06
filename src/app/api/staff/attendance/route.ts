/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/staff/attendance/route.ts
 *
 * Description:
 * This REST endpoint runs the daily attendance board used by educators on a
 * tablet at the front door. Inputs are a GET request with an optional ?date=
 * (defaults to today in Calgary), a POST request with { childId } to check a
 * child in, a PUT request with { childId } to check them out, or a DELETE request
 * with ?childId= to undo today's record, all from signed-in staff or the owner.
 * Processing for GET loads children, that day's attendance, and that day's
 * absence notices concurrently and merges them per child. Check-in and check-out
 * call the check_in_child and check_out_child database functions, which use an
 * upsert keyed on (child, date): if two educators tap the same child at once,
 * the database keeps one row and the first arrival time instead of creating
 * duplicates or errors. Outputs are JSON: { data: AttendanceBoard } for GET and
 * the saved AttendanceRow for POST and PUT.
 */
import { z } from "zod";
import { ApiError, ok, readJson, readQuery, requireApiUser, route, unwrap } from "@/lib/api";
import { calgaryToday } from "@/lib/format";
import { attendanceActionSchema, attendanceQuerySchema, isoDate } from "@/lib/validation";
import type { AttendanceBoard, AttendanceBoardRow } from "@/types/api";
import type { AbsenceNoticeRow, AttendanceRow } from "@/types/database";

// ---- GET: board for one day ----
export const GET = route(async (request: Request) => {
  const { supabase } = await requireApiUser(["owner", "staff"]);
  const { date } = readQuery(request, attendanceQuerySchema);
  const day = date ?? calgaryToday();

  const [childrenResult, attendanceResult, noticesResult] = await Promise.all([
    supabase
      .from("children")
      .select("id, first_name, last_name, date_of_birth, allergies, program_id, status, program:programs(name, sort_order)")
      .eq("status", "enrolled")
      .order("first_name"),
    supabase.from("attendance").select("*").eq("attendance_date", day),
    supabase.from("absence_notices").select("id, child_id, notice_type, pickup_time, reason, acknowledged").eq("notice_date", day),
  ]);

  const children = unwrap(childrenResult) as unknown as (AttendanceBoardRow["child"] & {
    program: { name: string; sort_order: number } | null;
  })[];
  const attendance = unwrap(attendanceResult) as AttendanceRow[];
  const notices = unwrap(noticesResult) as Pick<AbsenceNoticeRow, "id" | "child_id" | "notice_type" | "pickup_time" | "reason" | "acknowledged">[];

  // ---- Merge per child, grouped by program order ----
  const rows: AttendanceBoardRow[] = children
    .sort((a, b) => (a.program?.sort_order ?? 0) - (b.program?.sort_order ?? 0))
    .map(({ program, ...child }) => {
      const notice = notices.find((item) => item.child_id === child.id);
      return {
        child: { ...child, program_name: program?.name ?? "" },
        attendance: attendance.find((item) => item.child_id === child.id) ?? null,
        notice: notice
          ? { id: notice.id, notice_type: notice.notice_type, pickup_time: notice.pickup_time, reason: notice.reason, acknowledged: notice.acknowledged }
          : null,
      };
    });

  const board: AttendanceBoard = { date: day, rows };
  return ok(board);
});

// ---- POST: check in (idempotent) ----
export const POST = route(async (request: Request) => {
  const { supabase } = await requireApiUser(["owner", "staff"]);
  const { childId } = await readJson(request, attendanceActionSchema);
  const record = unwrap(await supabase.rpc("check_in_child", { p_child_id: childId }));
  return ok(record, 201);
});

// ---- PUT: check out (idempotent) ----
export const PUT = route(async (request: Request) => {
  const { supabase } = await requireApiUser(["owner", "staff"]);
  const { childId } = await readJson(request, attendanceActionSchema);
  const record = unwrap(await supabase.rpc("check_out_child", { p_child_id: childId }));
  return ok(record);
});

// ---- DELETE: undo a mistaken record ----
const deleteQuerySchema = z.object({ childId: z.uuid(), date: isoDate.optional() });

export const DELETE = route(async (request: Request) => {
  const { supabase } = await requireApiUser(["owner", "staff"]);
  const { childId, date } = readQuery(request, deleteQuerySchema);

  const deleted = unwrap(
    await supabase.from("attendance").delete().eq("child_id", childId).eq("attendance_date", date ?? calgaryToday()).select("id"),
  );
  if (!deleted || deleted.length === 0) throw new ApiError(404, "No attendance record to undo for that child.");
  return ok({ deleted: true });
});
