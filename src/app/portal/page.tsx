/**
 * Author: [TEAMMATE PLACEHOLDER — Track B: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/portal/page.tsx
 *
 * Description:
 * This page will be the parent portal's home: a feed of daily reports for the
 * signed-in parent's children. Its inputs will be the parent's linked children
 * from GET /api/parent/children and their recent reports from GET
 * /api/parent/reports, loaded with the useApi hook. Processing will let the
 * parent switch between children, then show each day's report as a card with
 * meals and what they ate, nap length, mood, activities, toileting notes, any
 * incident highlighted in coral, and the educator's personal note. The output
 * will be a phone-first view that answers "how was my child's day?" at pickup.
 */
import { PageHeader } from "@/components/ui/Card";
import { ScaffoldNotice } from "@/components/scaffold/ScaffoldNotice";

export default function ParentHomePage() {
  return (
    <>
      <PageHeader title="My children" description="Daily reports from your child's educators appear here." />

      {/* TODO (Track B): build the daily report feed. */}
      <ScaffoldNotice
        track="B"
        title="Parent home – daily reports"
        tasks={[
          "Implement GET /api/parent/children and GET /api/parent/reports first.",
          "Add 'use client' and load both with the useApi hook from @/hooks/useApi.",
          "Child switcher: one pill button per child (Avatar + first name); store the selected child id in useState.",
          "Report card per day: date (formatDate), meals_eaten + meal_notes, nap_hours, mood, activities, toileting_notes, educator_note.",
          "If had_incident is true, show incident_details in a coral Alert at the top of that card.",
          "Empty state when there are no reports yet; check it at 375px wide.",
        ]}
      />
    </>
  );
}
