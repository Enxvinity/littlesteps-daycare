/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/types/api.ts
 *
 * Description:
 * This file declares the JSON response shapes returned by the owner and staff
 * REST API routes. Its inputs are the database row types from database.ts,
 * combined into the richer objects that screens actually need (for example an
 * application together with its program name, or an attendance board row that
 * merges a child, today's attendance, and any absence notice). Processing happens
 * only at compile time, where TypeScript checks that each route returns exactly
 * these shapes and each client component reads them correctly. The output is a
 * shared contract between the server routes and the dashboards that call them.
 */
import type {
  AbsenceNoticeRow,
  AccountInviteRow,
  AnnouncementRow,
  AttendanceRow,
  ChildRow,
  ContactMessageRow,
  DailyReportRow,
  EnrollmentApplicationRow,
  ProfileRow,
  ProgramRow,
} from "@/types/database";

// ---- Small reusable pieces ----
export type ProgramSummary = Pick<ProgramRow, "id" | "name" | "slug">;
export type ChildSummary = Pick<ChildRow, "id" | "first_name" | "last_name" | "date_of_birth" | "allergies" | "program_id" | "status">;

// ---- Owner: overview ----
export type OverviewStats = {
  pendingApplications: number;
  waitlistTotal: number;
  enrolledChildren: number;
  checkedInToday: number;
  unreadMessages: number;
  upcomingAbsences: number;
  programs: {
    id: string;
    name: string;
    capacity: number;
    enrolled: number;
    pending: number;
    waitlist: number;
    openSpots: number;
  }[];
};

// ---- Owner: applications and waitlist ----
export type ApplicationWithProgram = EnrollmentApplicationRow & {
  program: ProgramSummary | null;
  waitlist_position: number | null;
};

export type WaitlistGroup = {
  program: ProgramSummary & { capacity: number };
  entries: {
    id: string;
    position: number;
    application: Pick<
      EnrollmentApplicationRow,
      "id" | "child_first_name" | "child_last_name" | "child_date_of_birth" | "guardian_name" | "guardian_email" | "guardian_phone" | "preferred_start_date" | "created_at"
    >;
  }[];
};

// ---- Owner: accounts ----
export type AccountWithChildren = ProfileRow & {
  children: { id: string; name: string; relationship: string }[];
};

export type AccountsPayload = {
  accounts: AccountWithChildren[];
  pendingInvites: AccountInviteRow[];
  children: (ChildSummary & { program_name: string })[];
  serviceRoleConfigured: boolean;
};

// ---- Owner: messages ----
export type MessagesPayload = ContactMessageRow[];

// ---- Staff: attendance board ----
export type AttendanceBoardRow = {
  child: ChildSummary & { program_name: string };
  attendance: AttendanceRow | null;
  notice: Pick<AbsenceNoticeRow, "id" | "notice_type" | "pickup_time" | "reason" | "acknowledged"> | null;
};

export type AttendanceBoard = {
  date: string;
  rows: AttendanceBoardRow[];
};

// ---- Staff: reports, announcements, absences ----
export type ReportWithChild = DailyReportRow & {
  child: Pick<ChildRow, "id" | "first_name" | "last_name"> | null;
  author_name: string | null;
};

export type AnnouncementWithAuthor = AnnouncementRow & { author_name: string | null };

export type AbsenceWithChild = AbsenceNoticeRow & {
  child: Pick<ChildRow, "id" | "first_name" | "last_name"> | null;
  parent_name: string | null;
};

export type ChildListItem = ChildSummary & { program_name: string };
