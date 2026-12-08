/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/validation.ts
 *
 * Description:
 * This module defines the Zod validation schemas for every request body and
 * query string accepted by the owner and staff REST API routes. Its inputs are
 * the untrusted JSON objects and URL parameters that arrive from browsers.
 * Processing describes, field by field, which values are required, their types,
 * their length and range limits, and simple cross-field rules (for example an
 * incident report must include details), mirroring the database constraints so
 * users get clear messages before anything reaches PostgreSQL. The outputs are
 * exported schemas plus the TypeScript input types inferred from them, which
 * client forms reuse so both sides agree on the exact request shape. Each schema
 * trims text and rejects values the database would refuse, so errors are caught
 * early with a friendly message. Optional text fields are turned into null so
 * the database never stores empty strings.
 */
import { z } from "zod";
import { MOODS, USER_ROLES } from "@/types/database";

// ---- Reusable field rules ----
const trimmed = (max: number) => z.string().trim().min(1, "Required.").max(max, `Must be ${max} characters or fewer.`);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .optional()
    .nullable()
    .transform((value) => (value ? value : null));
export const isoDate = z.iso.date({ message: "Use the format YYYY-MM-DD." });

// ---- Programs (owner) ----
export const programSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and dashes only.").max(40),
  name: trimmed(80),
  ageRange: trimmed(60),
  schedule: trimmed(160),
  monthlyFee: z.number().min(0).max(10000),
  capacity: z.number().int().min(1).max(200),
  ratio: optionalText(60),
  description: z.string().trim().max(1000).default(""),
  includes: z.array(z.string().trim().min(1).max(120)).max(10).default([]),
  sortOrder: z.number().int().min(0).max(100).default(0),
  isActive: z.boolean().default(true),
});
export type ProgramInput = z.infer<typeof programSchema>;

// ---- FAQs (owner) ----
export const faqSchema = z.object({
  question: trimmed(300),
  answer: trimmed(2000),
  sortOrder: z.number().int().min(0).max(100).default(0),
  isPublished: z.boolean().default(true),
});
export type FaqInput = z.infer<typeof faqSchema>;

// ---- Site settings (owner) ----
export const settingsSchema = z.object({
  centerName: trimmed(120),
  phone: trimmed(30),
  email: z.email("Enter a valid email address."),
  addressLine: trimmed(160),
  city: trimmed(80),
  province: trimmed(40),
  postalCode: trimmed(10),
  hours: trimmed(300),
  licenceNote: trimmed(300),
});
export type SettingsInput = z.infer<typeof settingsSchema>;

// ---- Applications and waitlist (owner) ----
export const applicationActionSchema = z.object({
  action: z.enum(["approve", "decline"]),
});

export const applicationQuerySchema = z.object({
  status: z.enum(["pending", "approved", "declined", "waitlisted", "all"]).default("all"),
});

export const waitlistMoveSchema = z.object({
  position: z.number().int().min(1).max(500),
});

// ---- Accounts (owner) ----
export const createAccountSchema = z
  .object({
    mode: z.enum(["invite", "create"]),
    email: z.email("Enter a valid email address.").transform((value) => value.toLowerCase()),
    fullName: trimmed(120),
    role: z.enum(USER_ROLES as [string, ...string[]]).refine((value) => value !== "owner", {
      message: "Only staff and parent accounts can be created here.",
    }),
    childIds: z.array(z.uuid()).max(10).default([]),
    password: z.string().min(8, "Use at least 8 characters.").max(72).optional(),
  })
  .refine((value) => value.mode === "invite" || Boolean(value.password), {
    message: "A temporary password is required to create the account directly.",
    path: ["password"],
  });
export type CreateAccountInput = z.infer<typeof createAccountSchema>;

export const linkChildrenSchema = z.object({
  childId: z.uuid(),
  action: z.enum(["link", "unlink"]),
  relationship: z.string().trim().max(40).optional(),
});

// ---- Messages (owner) ----
export const messageUpdateSchema = z.object({
  isRead: z.boolean(),
});

// ---- Attendance (staff/owner) ----
export const attendanceActionSchema = z.object({
  childId: z.uuid(),
});

export const attendanceQuerySchema = z.object({
  date: isoDate.optional(),
});

// ---- Daily reports (staff/owner) ----
export const dailyReportSchema = z
  .object({
    childId: z.uuid(),
    reportDate: isoDate,
    mealsEaten: z.number().int().min(0).max(6),
    mealNotes: optionalText(500),
    napHours: z.number().min(0).max(6).multipleOf(0.5, "Use half-hour steps."),
    mood: z.enum(MOODS as [string, ...string[]]),
    activities: optionalText(1000),
    toiletingNotes: optionalText(500),
    hadIncident: z.boolean().default(false),
    incidentDetails: optionalText(1000),
    educatorNote: optionalText(1500),
  })
  .refine((value) => !value.hadIncident || Boolean(value.incidentDetails), {
    message: "Describe what happened when an incident is reported.",
    path: ["incidentDetails"],
  });
export type DailyReportInput = z.infer<typeof dailyReportSchema>;

export const reportQuerySchema = z.object({
  date: isoDate.optional(),
  childId: z.uuid().optional(),
});

// ---- Announcements (staff/owner) ----
export const announcementSchema = z.object({
  title: trimmed(140),
  body: trimmed(4000),
  isPinned: z.boolean().default(false),
});
export type AnnouncementInput = z.infer<typeof announcementSchema>;

// ---- Absence notices (staff/owner) ----
export const absenceAcknowledgeSchema = z.object({
  acknowledged: z.boolean(),
});

export const absenceQuerySchema = z.object({
  from: isoDate.optional(),
});
