/**
 * Author: Micah Grace Ramos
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
import { ButtonLink } from "@/components/ui/Button";
import { AvailabilityBadge } from "@/components/public/AvailabilityBadge";
import { getPublicPrograms } from "@/lib/public-data";
import { formatCurrency } from "@/lib/format";

export const metadata: Metadata = {
  title: "Programs & Fees",
  description: "Infant, toddler, preschool, and before & after school programs in Calgary, with monthly fees and current availability.",
};

export default async function ProgramsPage() {
  const programs = await getPublicPrograms();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageHeader title="Programs & fees" description="Care for children from 12 months to Grade 6. Fees are monthly, in Canadian dollars, and spots update live." />

      <div className="grid gap-5 md:grid-cols-2">
        {programs.map((program) => {
          const full = program.availability?.open_spots === 0;
          return (
            <article key={program.id} className="flex flex-col gap-3 rounded-2xl border border-line p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-extrabold">{program.name}</h2>
                  <p className="text-ink-soft">{program.age_range}</p>
                </div>
                <AvailabilityBadge availability={program.availability} />
              </div>

              <p className="text-3xl font-extrabold">
                {formatCurrency(program.monthly_fee_cents)}
                <span className="text-[15px] font-medium text-ink-soft"> / month</span>
              </p>

              <div className="flex flex-wrap gap-2 text-sm">
                <span className="rounded-lg bg-mist px-2.5 py-1">{program.schedule}</span>
                {program.ratio && <span className="rounded-lg bg-mist px-2.5 py-1">Ratio {program.ratio}</span>}
              </div>

              <p className="text-[15px] text-ink-soft">{program.description}</p>

              <ul className="list-disc space-y-1 pl-5 text-[15px] text-ink-soft">
                {program.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <ButtonLink href={`/enroll?program=${program.slug}`} variant={full ? "secondary" : "primary"} className="mt-auto self-start">
                {full ? "Join the waitlist" : "Apply for this program"}
              </ButtonLink>
            </article>
          );
        })}
      </div>

      <div className="mt-8 rounded-2xl bg-mint-soft p-6 text-[15px]">
        <p>
          <strong>Affordability grants.</strong> As a licensed facility-based program, eligible families receive Alberta affordability funding,
          which lowers the amount you pay each month. We confirm your final parent fee when your enrollment is approved.
        </p>
      </div>
    </div>
  );
}
