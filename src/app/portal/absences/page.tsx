/**
 * Author: [TEAMMATE PLACEHOLDER — Track B: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/portal/absences/page.tsx
 *
 * Description:
 * This page will let a parent tell the centre, from their phone, that a child
 * will be absent or picked up early. Its inputs will be the parent's children
 * (GET /api/parent/children), their past and upcoming notices (GET
 * /api/parent/absences), and the AbsenceForm entries. Processing will render the
 * form, submit new notices with POST, list existing notices with a "Seen by
 * staff" badge once acknowledged, and allow cancelling a future, not-yet-seen
 * notice with DELETE. The output will be a quick, mobile-friendly way to keep
 * the attendance board accurate without a phone call.
 */
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { ScaffoldNotice } from "@/components/scaffold/ScaffoldNotice";
import { AbsenceForm } from "@/app/portal/absences/AbsenceForm";

export const metadata: Metadata = { title: "Report an absence" };

export default function ParentAbsencesPage() {
  return (
    <>
      <PageHeader title="Report an absence or early pickup" description="Let us know before 9:00 a.m. so we can plan the day." />
      <AbsenceForm />
      <ScaffoldNotice
        track="B"
        title="Absence notices"
        tasks={[
          "Implement GET/POST /api/parent/absences and DELETE /api/parent/absences/[id].",
          "Finish AbsenceForm.tsx (see its TODO).",
          "Below the form, list the parent's notices with a 'Seen by staff' badge and a Cancel button (ConfirmButton) for future, unseen ones.",
        ]}
      />
    </>
  );
}
