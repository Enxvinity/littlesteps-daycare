/**
 * Author: [TEAMMATE PLACEHOLDER — Track A: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/(public)/enroll/page.tsx
 *
 * Description:
 * This Server Component will host the public online enrollment application.
 * Its inputs will be the list of active programs with availability (so the form
 * can show which programs are full) and an optional ?program= slug when the
 * visitor arrives from a program card. Processing will explain what happens
 * after applying (owner review, or automatic waitlist placement when a program
 * is full), then render the EnrollmentForm client component with the program
 * list. The output will be a single, mobile-friendly page where families apply
 * or join the waitlist without creating an account.
 */
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { ScaffoldNotice } from "@/components/scaffold/ScaffoldNotice";
import { EnrollmentForm } from "@/app/(public)/enroll/EnrollmentForm";

export const metadata: Metadata = {
  title: "Apply or join the waitlist",
  description: "Apply online for a space at LittleSteps. If a program is full, you will be added to the waitlist automatically.",
};

export default function EnrollPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader
        title="Apply for a space"
        description="It takes about three minutes. If your program is full, we will add you to the waitlist right away and tell you your place in line."
      />

      {/* TODO (Track A): pass programs to the form. */}
      <ScaffoldNotice
        track="A"
        title="Enroll page"
        tasks={[
          "Make the page async; load programs with getPublicPrograms() and pass them to <EnrollmentForm programs={...} />.",
          "Read the optional ?program=<slug> search param and pre-select that program.",
          "Finish EnrollmentForm.tsx and implement POST /api/applications.",
        ]}
      />
      <EnrollmentForm />
    </div>
  );
}
