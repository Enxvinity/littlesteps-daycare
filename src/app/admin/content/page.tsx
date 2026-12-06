/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/admin/content/page.tsx
 *
 * Description:
 * This page gathers the three site-content editors the owner uses to keep the
 * public website current: programs and fees, FAQs, and centre contact settings.
 * Its input is simply a visit from the signed-in owner (the admin layout has
 * already verified the role). Processing sets the page title and lays out the
 * ProgramsEditor, FaqsEditor, and SettingsEditor client components, each of
 * which loads and saves its own data through the owner REST API independently,
 * so a slow section never blocks the others. The output is a single content
 * management screen whose changes appear on the public pages.
 */
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { FaqsEditor } from "@/app/admin/content/FaqsEditor";
import { ProgramsEditor } from "@/app/admin/content/ProgramsEditor";
import { SettingsEditor } from "@/app/admin/content/SettingsEditor";

export const metadata: Metadata = { title: "Programs & content" };

export default function ContentPage() {
  return (
    <>
      <PageHeader title="Programs & site content" description="Changes here update the public website: program fees and capacity, FAQs, and your contact details." />
      <div className="space-y-6">
        <ProgramsEditor />
        <FaqsEditor />
        <SettingsEditor />
      </div>
    </>
  );
}
