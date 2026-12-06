/**
 * Author: [TEAMMATE PLACEHOLDER — Track B: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/contracts/parent-api.ts
 *
 * Description:
 * This file is the agreed contract for the parent REST API owned by Track B:
 * GET /api/parent/children, GET /api/parent/reports, GET /api/parent/attendance,
 * GET and POST /api/parent/absences, and DELETE /api/parent/absences/[id]. Its
 * inputs are the query parameters and JSON bodies those routes accept. Processing
 * is done by the Zod schemas below, which validate the absence-notice form and
 * the query filters, while the response types describe exactly what each route
 * must return to the parent portal pages. The outputs are the exported schemas
 * and types shared by the parent pages and routes so both halves fit together.
 * The contract was set up with the project scaffold; Track B may extend it but
 * should keep the field names.
 */
import { z } from "zod";
import type { AbsenceNoticeRow, AttendanceRow, DailyReportRow } from "@/types/database";

const isoDate = z.iso.date({ message: "Use the format YYYY-MM-DD." });

// ---- GET /api/parent/children ----
export type ParentChild = {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  programName: string;
  allergies: string | null;
  relationship: string;
};

// ---- GET /api/parent/reports?childId=&limit= ----
export const parentReportsQuerySchema = z.object({
  childId: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(60).default(14),
});
export type ParentReport = DailyReportRow & { childName: string; authorName: string | null };

// ---- GET /api/parent/attendance?childId=&from= ----
export const parentAttendanceQuerySchema = z.object({
  childId: z.uuid().optional(),
  from: isoDate.optional(),
});
export type ParentAttendance = AttendanceRow & { childName: string };

// ---- GET + POST /api/parent/absences ----
export const absenceNoticeRequestSchema = z
  .object({
    childId: z.uuid("Choose a child."),
    noticeType: z.enum(["absence", "early_pickup"]),
    noticeDate: isoDate,
    pickupTime: z
      .string()
      .regex(/^\d{2}:\d{2}$/, "Use the format HH:MM.")
      .optional(),
    reason: z.string().trim().max(500).optional(),
  })
  .refine((value) => value.noticeType === "absence" || Boolean(value.pickupTime), {
    message: "Pick-up time is required for an early pickup.",
    path: ["pickupTime"],
  });
export type AbsenceNoticeRequest = z.infer<typeof absenceNoticeRequestSchema>;
export type ParentAbsence = AbsenceNoticeRow & { childName: string };
