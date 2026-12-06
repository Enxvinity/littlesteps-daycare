/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/types/database.ts
 *
 * Description:
 * This file declares TypeScript types that mirror every table and enum in the
 * LittleSteps Supabase PostgreSQL database. Its inputs are the column
 * definitions from the migrations in supabase/migrations, written out by hand so
 * the whole team can read them easily. Processing happens at compile time only:
 * TypeScript uses these types to check that pages, API routes, and components
 * read and write the correct fields with the correct value types. The output is
 * a set of exported row types (for example ProgramRow and AttendanceRow) and
 * enum unions (for example UserRole) imported throughout the codebase.
 */

// ---- Enums ----
export type UserRole = "owner" | "staff" | "parent";
export type ApplicationStatus = "pending" | "approved" | "declined" | "waitlisted";
export type ChildStatus = "enrolled" | "withdrawn";
export type NoticeType = "absence" | "early_pickup";
export type Mood = "happy" | "calm" | "tired" | "fussy" | "upset";

export const MOODS: Mood[] = ["happy", "calm", "tired", "fussy", "upset"];
export const USER_ROLES: UserRole[] = ["owner", "staff", "parent"];

// ---- People ----
export type ProfileRow = {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  phone: string | null;
  created_at: string;
};

export type AccountInviteRow = {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  child_ids: string[];
  invited_by: string | null;
  claimed_at: string | null;
  created_at: string;
};

// ---- Programs and children ----
export type ProgramRow = {
  id: string;
  slug: string;
  name: string;
  age_range: string;
  schedule: string;
  monthly_fee_cents: number;
  capacity: number;
  ratio: string | null;
  description: string;
  includes: string[];
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ProgramAvailability = {
  program_id: string;
  capacity: number;
  enrolled_count: number;
  pending_count: number;
  waitlist_count: number;
  open_spots: number;
};

export type ChildRow = {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  program_id: string;
  status: ChildStatus;
  allergies: string | null;
  application_id: string | null;
  created_at: string;
};

export type ParentChildRow = {
  parent_id: string;
  child_id: string;
  relationship: string;
  created_at: string;
};

// ---- Enrollment ----
export type EnrollmentApplicationRow = {
  id: string;
  program_id: string;
  child_first_name: string;
  child_last_name: string;
  child_date_of_birth: string;
  guardian_name: string;
  guardian_email: string;
  guardian_phone: string;
  preferred_start_date: string;
  notes: string | null;
  status: ApplicationStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
};

export type WaitlistEntryRow = {
  id: string;
  application_id: string;
  program_id: string;
  position: number;
  created_at: string;
};

// ---- Daily operations ----
export type AttendanceRow = {
  id: string;
  child_id: string;
  attendance_date: string;
  check_in_at: string | null;
  check_out_at: string | null;
  recorded_by: string | null;
  notes: string | null;
  updated_at: string;
};

export type DailyReportRow = {
  id: string;
  child_id: string;
  report_date: string;
  meals_eaten: number;
  meal_notes: string | null;
  nap_hours: number;
  mood: Mood;
  activities: string | null;
  toileting_notes: string | null;
  had_incident: boolean;
  incident_details: string | null;
  educator_note: string | null;
  author_id: string | null;
  created_at: string;
  updated_at: string;
};

export type AnnouncementRow = {
  id: string;
  title: string;
  body: string;
  is_pinned: boolean;
  author_id: string | null;
  published_at: string;
  updated_at: string;
};

export type AbsenceNoticeRow = {
  id: string;
  child_id: string;
  parent_id: string;
  notice_type: NoticeType;
  notice_date: string;
  pickup_time: string | null;
  reason: string | null;
  acknowledged: boolean;
  acknowledged_by: string | null;
  acknowledged_at: string | null;
  created_at: string;
};

// ---- Site content ----
export type FaqRow = {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
};

export type SiteSettingsRow = {
  id: number;
  center_name: string;
  phone: string;
  email: string;
  address_line: string;
  city: string;
  province: string;
  postal_code: string;
  hours: string;
  licence_note: string;
  updated_at: string;
};

export type ContactMessageRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
};
