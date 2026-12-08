/**
 * Author: Millie Julianne Padua
 * Date: December 5, 2026
 * File: src/app/portal/absences/page.tsx
 *
 * Description:
 * This page lets a parent tell the centre, from their phone, that a child will
 * be absent or picked up early. Its input is a visit from a signed-in parent,
 * already verified by the portal layout. Processing sets the browser tab title
 * and page heading. It then renders the AbsenceNotices client component, which
 * holds the notice form and the list of notices already sent. The output is a
 * quick, mobile-friendly way to keep the staff attendance board accurate without
 * a phone call.
 */
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { AbsenceNotices } from "./AbsenceNotices";

export const metadata: Metadata = { title: "Report an absence" };

export default function ParentAbsencesPage() {
  return (
    <>
      <PageHeader title="Report an absence or early pickup" description="Let us know before 9:00 a.m. so we can plan the day." />
      <AbsenceNotices />
    </>
  );
}
