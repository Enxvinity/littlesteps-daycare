/**
 * Author: Micah Grace Ramos (revised by Hardy Ahuja, December 8, 2026)
 * Date: December 5, 2026
 * File: src/app/(public)/page.tsx
 *
 * Description:
 * This Server Component is the LittleSteps home page, the first thing
 * prospective Calgary families see. Its inputs are the active programs with live
 * availability (getPublicPrograms) and the centre's contact settings
 * (getSiteSettings), loaded together with Promise.all. Processing builds a plain,
 * specific introduction to the centre, a live "openings right now" list that
 * reads each program's open spots and waitlist length, a typical daily
 * schedule, a short note from the director, and a closing line with the phone
 * number and address, all responsive from phone to desktop. The output is a
 * fast, cached page that sends families to Programs & Fees, Enroll, or Contact.
 */
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { getPublicPrograms, getSiteSettings } from "@/lib/public-data";
import { formatCurrency } from "@/lib/format";

// ---- A normal weekday at the centre ----
const DAY = [
  { time: "7:00", what: "Doors open. Breakfast snack for early arrivals." },
  { time: "8:30", what: "School-age kids head out with an educator for the morning bell." },
  { time: "9:30", what: "Outside. We go out every day unless it's colder than -20 with the wind." },
  { time: "11:45", what: "Hot lunch, cooked in our kitchen. This week: chicken and rice, lentil soup, pasta bake." },
  { time: "12:30", what: "Naps for the little ones, books and quiet play for everyone else." },
  { time: "3:15", what: "After-school group arrives. Snack, homework table, then the gym or the park." },
  { time: "5:00", what: "Reports go out to parents so you can read them before pickup." },
  { time: "6:00", what: "Last pickup." },
];

export default async function HomePage() {
  const [programs, settings] = await Promise.all([getPublicPrograms(), getSiteSettings().catch(() => null)]);
  const phone = settings?.phone ?? "(403) 555-0142";

  return (
    <>
      {/* ---- Intro + live openings ---- */}
      <section className="mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <h1 className="font-display text-4xl leading-[1.1] text-ink sm:text-[3.4rem]">Child care across from Olympic Plaza.</h1>
          <div className="mt-6 max-w-xl space-y-4 text-lg text-ink-soft">
            <p>
              LittleSteps is a licensed centre in downtown Calgary with room for 36 kids, from one-year-olds up to Grade 6. We&apos;re open 7 to 6 on
              weekdays, we cook lunch here, and every family gets a short note about their child&apos;s day before pickup.
            </p>
            <p>If you work downtown, you can walk over at lunch. A lot of our parents do.</p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href="/enroll" variant="urgent" size="lg">
              Apply for a spot
            </ButtonLink>
            <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="font-semibold text-ink underline decoration-mint decoration-2 underline-offset-4">
              Or call to book a tour: {phone}
            </a>
          </div>
        </div>

        <aside className="self-start rounded-xl border border-line">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-bold">Openings right now</h2>
            <p className="text-sm text-ink-soft">Updated automatically from our enrollment list.</p>
          </div>
          <ul className="divide-y divide-line">
            {programs.map((program) => {
              const open = program.availability?.open_spots ?? 0;
              const waiting = program.availability?.waitlist_count ?? 0;
              return (
                <li key={program.id}>
                  <Link href={`/programs#${program.slug}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-mist">
                    <span>
                      <span className="block font-semibold">{program.name}</span>
                      <span className="block text-sm text-ink-soft">
                        {program.age_range} · {formatCurrency(program.monthly_fee_cents).replace(".00", "")}/mo
                      </span>
                    </span>
                    <span className={`shrink-0 text-sm font-semibold ${open > 0 ? "text-mint-deep" : "text-coral-deep"}`}>
                      {open > 0 ? `${open} ${open === 1 ? "spot" : "spots"} open` : waiting > 0 ? `Full, ${waiting} waiting` : "Full"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="border-t border-line px-5 py-3 text-xs text-ink-soft">Fees shown before the Alberta affordability grant, which most families qualify for.</p>
        </aside>
      </section>

      {/* ---- A day here ---- */}
      <section className="border-y border-line bg-mist">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="font-display text-3xl">What a day looks like</h2>
            <p className="mt-3 text-ink-soft">
              Every room runs a little differently, but this is the rough shape of a weekday. Infants keep their own nap and bottle schedule from home.
            </p>
          </div>
          <ol className="divide-y divide-line border-y border-line">
            {DAY.map((item) => (
              <li key={item.time} className="grid grid-cols-[4.5rem_1fr] gap-4 py-3">
                <span className="font-semibold tabular-nums text-ink">{item.time}</span>
                <span className="text-ink-soft">{item.what}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---- Note from the director ---- */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.6fr]">
        <h2 className="font-display text-3xl">A note from Priya</h2>
        <div className="max-w-2xl space-y-4 text-[17px] leading-relaxed text-ink">
          <p>
            I started LittleSteps after years of working in bigger centres where parents found out about their kid&apos;s day from a sticky note on the
            cubby. We&apos;re small on purpose. Every educator here knows every child, and you&apos;ll know them too.
          </p>
          <p>
            Once your child starts, you&apos;ll have a parent login where you can read their daily report, check drop-off and pickup times, and let us
            know if they&apos;re home sick. No app to download, it works in your phone&apos;s browser.
          </p>
          <p>Come by for a tour any weekday morning. Bring the kids, they usually head straight for the water table.</p>
          <p className="font-semibold">Priya Sandhu, Director</p>
        </div>
      </section>

      {/* ---- Closing line ---- */}
      <section className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
        <div className="flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg">
            <span className="font-semibold">{settings ? `${settings.address_line}, ${settings.city}` : "800 Macleod Trail SE, Calgary"}</span>
            <span className="text-ink-soft"> · Monday to Friday, 7:00 a.m. to 6:00 p.m.</span>
          </p>
          <div className="flex gap-3">
            <ButtonLink href="/programs" variant="secondary">
              Programs &amp; fees
            </ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Contact us
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
