/**
 * Author: Micah Grace Ramos
 * Date: December 5, 2026
 * File: src/app/(public)/page.tsx
 *
 * Description:
 * This Server Component will be the LittleSteps home page, the first thing
 * prospective Calgary families see. Its inputs will be the active programs with
 * live availability (from getPublicPrograms in src/lib/public-data.ts) and the
 * centre's contact settings (from getSiteSettings). Processing will lay out a
 * welcoming hero with the main call to action, a short summary of each age group
 * with its open-spot badge, the reasons families choose LittleSteps (licensing,
 * educators, meals, daily updates), and a closing call to apply or book a tour,
 * all responsive from phone to desktop. The output will be a fast, cached page
 * that sends families to Programs & Fees, Enroll, or Contact.
 */
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { AvailabilityBadge } from "@/components/public/AvailabilityBadge";
import { getPublicPrograms } from "@/lib/public-data";
import { formatCurrency } from "@/lib/format";

const PORTAL_FEATURES = [
  { title: "Daily report", text: "Meals, naps, mood, activities and a personal note from the educator." },
  { title: "Attendance", text: "See check-in and check-out times for your children." },
  { title: "Absence notices", text: "Tell staff about a sick day or early pickup from your phone." },
];

const REASONS = [
  { title: "Licensed in Alberta", text: "A licensed facility-based program, eligible for provincial affordability grants." },
  { title: "Qualified educators", text: "Certified early childhood educators and small ratios in every room." },
  { title: "Hot lunches", text: "Two snacks and a hot lunch prepared on site, included in full-day fees." },
  { title: "Daily reports", text: "See how your child’s day went in the parent portal, on any phone." },
];

export default async function HomePage() {
  const programs = await getPublicPrograms();

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="inline-flex rounded-full bg-mint-soft px-3 py-1 text-sm font-semibold text-ink">Licensed child care in Calgary</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">A warm, safe place for your child to grow, one little step at a time.</h1>
          <p className="mt-4 text-lg text-ink-soft">
            Infant, toddler, preschool, and before &amp; after school care, with daily updates sent straight to your phone.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/enroll" variant="urgent" size="lg">
              Apply or join the waitlist
            </ButtonLink>
            <ButtonLink href="/programs" variant="secondary" size="lg">
              See programs &amp; fees
            </ButtonLink>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-3xl bg-mint-soft p-6 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-wider text-mint-deep">Every day, in the parent portal</p>
          {PORTAL_FEATURES.map((feature) => (
            <div key={feature.title} className="rounded-2xl bg-white p-4 shadow-(--shadowcard)]">
              <p className="font-bold">{feature.title}</p>
              <p className="mt-1 text-sm text-ink-soft">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-mist">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">Our programs</h2>
              <p className="mt-1 text-ink-soft">Four age groups, one caring team. Availability updates live.</p>
            </div>
            <Link href="/programs" className="font-bold text-mint-deep hover:underline">
              See all fees and details →
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {programs.map((program) => (
              <div key={program.id} className="flex flex-col gap-1.5 rounded-2xl bg-white p-5 shadow-(--shadow-card)]">
                <div>
                  <AvailabilityBadge availability={program.availability} />
                </div>
                <h3 className="mt-2 text-xl font-extrabold">{program.name}</h3>
                <p className="text-sm text-ink-soft">{program.age_range}</p>
                <p className="mt-2 text-2xl font-extrabold">
                  {formatCurrency(program.monthly_fee_cents)}
                  <span className="text-sm font-medium text-ink-soft"> / month</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-extrabold tracking-tight">Why families choose LittleSteps</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {REASONS.map((reason) => (
            <div key={reason.title}>
              <div className="size-3 rounded-full bg-mint" aria-hidden />
              <h3 className="mt-3 text-lg font-extrabold">{reason.title}</h3>
              <p className="mt-1 text-[15px] text-ink-soft">{reason.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-ink p-8 text-white sm:p-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Ready to take the first step?</h2>
            <p className="mt-2 text-line">Apply online in about three minutes, or contact us to book a tour.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/enroll" size="lg">
              Apply now
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary" size="lg">
              Book a tour
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
