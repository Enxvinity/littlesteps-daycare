/**
 * Author: [TEAMMATE PLACEHOLDER — Track A: Millie Julianne Padua OR Micah Grace Ramos]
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
import { ButtonLink } from "@/components/ui/Button";
import { ScaffoldNotice } from "@/components/scaffold/ScaffoldNotice";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      {/* ---- Hero (starter) ---- */}
      <section className="max-w-3xl">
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
      </section>

      {/* TODO (Track A): build the rest of the home page below. */}
      <ScaffoldNotice
        track="A"
        title="Home page"
        tasks={[
          "Turn this into an async Server Component and load programs with getPublicPrograms() from @/lib/public-data.",
          "Add an 'Our programs' section: one card per program with age range, monthly fee (formatCurrency), and an open-spots or 'Waitlist only' badge.",
          "Add a 'Why families choose us' section (licensing, qualified educators, hot lunches, daily reports in the parent portal).",
          "Add a closing call-to-action band linking to /enroll and /contact.",
          "Check the layout at phone, tablet, and desktop widths; then delete this notice.",
        ]}
      />
    </div>
  );
}
