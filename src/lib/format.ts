/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/format.ts
 *
 * Description:
 * This module holds small formatting helpers used across every screen. Its
 * inputs are raw database values: fees stored as integer cents, ISO timestamps,
 * calendar dates (YYYY-MM-DD), time-of-day strings, and children's birth dates.
 * Processing converts them with the built-in Intl APIs using Canadian English
 * and the America/Edmonton time zone, so every visitor sees Calgary-local times
 * no matter where their device is, and computes ages and initials for avatars.
 * The outputs are display-ready strings such as "$1,300.00", "Mon, Dec 7",
 * "8:05 a.m.", "2 yrs 3 mos", and "AT".
 */

export const TIME_ZONE = "America/Edmonton";

// ---- Money ----
const currencyFormatter = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });

export function formatCurrency(cents: number): string {
  return currencyFormatter.format(cents / 100);
}

// ---- Dates (YYYY-MM-DD calendar days) ----
// Parse at noon UTC so the day never shifts when converted to a local zone.
function calendarDate(value: string): Date {
  return new Date(`${value}T12:00:00Z`);
}

export function formatDate(value: string, style: "short" | "long" = "short"): string {
  const options: Intl.DateTimeFormatOptions =
    style === "long"
      ? { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }
      : { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" };
  return new Intl.DateTimeFormat("en-CA", options).format(calendarDate(value));
}

// ---- Timestamps ----
export function formatTime(iso: string | null): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE }).format(
    new Date(iso),
  );
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

// "14:30:00" -> "2:30 p.m."
export function formatClockTime(value: string | null): string {
  if (!value) return "—";
  const [hours, minutes] = value.split(":").map(Number);
  return new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(
    new Date(Date.UTC(2000, 0, 1, hours, minutes)),
  );
}

// Today's date in Calgary as YYYY-MM-DD.
export function calgaryToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());
}

// ---- People ----
export function formatAge(dateOfBirth: string): string {
  const birth = calendarDate(dateOfBirth);
  const today = calendarDate(calgaryToday());
  let months = (today.getUTCFullYear() - birth.getUTCFullYear()) * 12 + (today.getUTCMonth() - birth.getUTCMonth());
  if (today.getUTCDate() < birth.getUTCDate()) months -= 1;
  months = Math.max(months, 0);
  if (months < 24) return `${months} mo${months === 1 ? "" : "s"}`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest === 0 ? `${years} yrs` : `${years} yrs ${rest} mo${rest === 1 ? "" : "s"}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function fullName(person: { first_name: string; last_name: string }): string {
  return `${person.first_name} ${person.last_name}`;
}
