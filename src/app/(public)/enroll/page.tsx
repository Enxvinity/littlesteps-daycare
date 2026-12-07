/**
 * Author: Micah Grace Ramos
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
import { EnrollmentForm } from "@/app/(public)/enroll/EnrollmentForm";
import { getPublicPrograms } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Apply or join the waitlist",
  description: "Apply online for a space at LittleSteps. If a program is full, you will be added to the waitlist automatically.",
};

type EnrollPageProps = {
  searchParams: Promise<{ program?: string }>;
};

export default async function EnrollPage({ searchParams }: EnrollPageProps) {
  const { program } = await searchParams;
  const programs = await getPublicPrograms();

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_20rem]">
      <div>
        <PageHeader
          title="Apply for a space"
          description="It takes about three minutes. If your program is full, we will add you to the waitlist right away and tell you your place in line."
        />
        <EnrollmentForm programs={programs} initialProgramSlug={program} />
      </div>

      <aside className="h-fit rounded-2xl bg-mist p-6 lg:mt-24">
        <h2 className="text-lg font-extrabold">What happens next</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] text-ink-soft">
          <li>The director reviews your application within two business days.</li>
          <li>If the program is full, you join the waitlist automatically.</li>
          <li>Once approved, you get an invite to set up your parent portal login.</li>
        </ol>
      </aside>
    </div>
  );
}
