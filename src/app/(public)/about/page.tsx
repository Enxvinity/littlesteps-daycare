/**
 * Author: [TEAMMATE PLACEHOLDER — Track A: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/(public)/about/page.tsx
 *
 * Description:
 * This Server Component will be the About & Staff page. Its inputs will be the
 * educator profiles in src/content/staff-profiles.ts and the centre's licensing
 * note from getSiteSettings. Processing will tell the LittleSteps story and
 * approach to care, explain licensing and what Alberta certification levels
 * mean for families, and render each educator as a card with an initials
 * avatar, role, certification, experience, and short bio in a responsive grid.
 * The output will be a page that builds trust with prospective parents.
 */
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { ScaffoldNotice } from "@/components/scaffold/ScaffoldNotice";

export const metadata: Metadata = {
  title: "About & Staff",
  description: "Meet the LittleSteps educators and learn about our licensing and approach to early learning.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageHeader title="About LittleSteps" description="A small, licensed Calgary centre where every educator knows every child by name." />

      {/* TODO (Track A): build the About & Staff content. */}
      <ScaffoldNotice
        track="A"
        title="About & Staff"
        tasks={[
          "Write a short 'Our story' and 'Our approach' section (play-based, Flight framework, outdoor time).",
          "Add a 'Licensing' section using settings.licence_note from getSiteSettings().",
          "Finish STAFF_PROFILES in src/content/staff-profiles.ts (five educators).",
          "Render a responsive grid of staff cards using <Avatar name=... size='lg' /> from @/components/ui/Avatar.",
        ]}
      />
    </div>
  );
}
