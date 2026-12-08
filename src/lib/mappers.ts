/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/mappers.ts
 *
 * Description:
 * This module converts validated API request objects into database column
 * objects. Its inputs are the camelCase objects produced by the Zod schemas in
 * validation.ts (for example ProgramInput with monthlyFee in dollars). Processing
 * renames every field to its snake_case database column and converts units where
 * needed, such as dollars to integer cents so money is never stored as a
 * floating-point number. The outputs are plain objects ready to pass to
 * Supabase insert or update calls, which keeps the API route handlers short and
 * guarantees create and update requests write exactly the same columns.
 */
import type { AnnouncementInput, DailyReportInput, FaqInput, ProgramInput, SettingsInput } from "@/lib/validation";

// ---- Programs (dollars → integer cents) ----
export function programToRow(input: ProgramInput) {
  return {
    slug: input.slug,
    name: input.name,
    age_range: input.ageRange,
    schedule: input.schedule,
    monthly_fee_cents: Math.round(input.monthlyFee * 100),
    capacity: input.capacity,
    ratio: input.ratio,
    description: input.description,
    includes: input.includes,
    sort_order: input.sortOrder,
    is_active: input.isActive,
  };
}

// ---- FAQs ----
export function faqToRow(input: FaqInput) {
  return {
    question: input.question,
    answer: input.answer,
    sort_order: input.sortOrder,
    is_published: input.isPublished,
  };
}

// ---- Centre settings ----
export function settingsToRow(input: SettingsInput) {
  return {
    center_name: input.centerName,
    phone: input.phone,
    email: input.email,
    address_line: input.addressLine,
    city: input.city,
    province: input.province,
    postal_code: input.postalCode,
    hours: input.hours,
    licence_note: input.licenceNote,
  };
}

// ---- Daily reports (incident details cleared when there is no incident) ----
export function reportToRow(input: DailyReportInput) {
  return {
    child_id: input.childId,
    report_date: input.reportDate,
    meals_eaten: input.mealsEaten,
    meal_notes: input.mealNotes,
    nap_hours: input.napHours,
    mood: input.mood,
    activities: input.activities,
    toileting_notes: input.toiletingNotes,
    had_incident: input.hadIncident,
    incident_details: input.hadIncident ? input.incidentDetails : null,
    educator_note: input.educatorNote,
  };
}

// ---- Announcements ----
export function announcementToRow(input: AnnouncementInput) {
  return {
    title: input.title,
    body: input.body,
    is_pinned: input.isPinned,
  };
}
