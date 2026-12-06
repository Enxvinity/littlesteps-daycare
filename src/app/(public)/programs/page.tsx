/**
 * Author: [TEAMMATE PLACEHOLDER — Track A: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/(public)/programs/page.tsx
 *
 * Description:
 * This Server Component will be the Programs & Fees page. Its input will be the
 * list of active programs with live availability returned by getPublicPrograms
 * (the same data served by GET /api/programs), which the owner edits from the
 * dashboard. Processing will display each age group (infant, toddler,
 * preschool, before & after school) with its age range, schedule and hours,
 * monthly fee in CAD, educator ratio, what is included, and whether spots are
 * open or the program is waitlist-only, plus a note about Alberta affordability
 * grants. The output will be a clear comparison that leads families to apply.
 */
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { ScaffoldNotice } from "@/components/scaffold/ScaffoldNotice";

export const metadata: Metadata = {
  title: "Programs & Fees",
  description: "Infant, toddler, preschool, and before & after school programs in Calgary, with monthly fees and current availability.",
};

export default function ProgramsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageHeader title="Programs & fees" description="Care for children from 12 months to Grade 6. Fees are monthly, in Canadian dollars." />

      {/* TODO (Track A): replace this notice with the program cards. */}
      <ScaffoldNotice
        track="A"
        title="Programs & Fees"
        tasks={[
          "Make the page async and call getPublicPrograms() from @/lib/public-data.",
          "Render one card per program: name, age_range, schedule, formatCurrency(monthly_fee_cents) per month, ratio, and the includes[] list.",
          "Show availability: availability.open_spots > 0 ? 'X spots open' (mint badge) : 'Waitlist only' (coral badge).",
          "Add an 'Apply for this program' button linking to /enroll?program=<slug>.",
          "Add a short affordability-grant note (see the FAQ seeded in the database for wording).",
        ]}
      />
    </div>
  );
}
