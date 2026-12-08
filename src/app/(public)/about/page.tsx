/**
 * Author: Micah Grace Ramos (revised by Hardy Ahuja, December 8, 2026)
 * Date: December 5, 2026
 * File: src/app/(public)/about/page.tsx
 *
 * Description:
 * This Server Component is the About & Staff page. Its inputs are the educator
 * profiles in src/content/staff-profiles.ts and the centre's licensing note from
 * getSiteSettings. Processing tells the LittleSteps story in a plain first-person
 * voice, lists how the centre runs day to day, explains licensing and what the
 * Alberta certification levels mean, and lists each educator with an initials
 * avatar, role, certification, years of experience, and a short bio. The output
 * is a page that builds trust with prospective parents without marketing
 * language.
 */
import type { Metadata } from "next";
import { Avatar } from "@/components/ui/Avatar";
import { STAFF_PROFILES } from "@/content/staff-profiles";
import { getSiteSettings } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "About & Staff",
  description: "Who runs LittleSteps, how the centre works day to day, and the five educators your child will see.",
};

const HOW_WE_RUN = [
  "Kids play outside twice a day, all year. Send snow pants.",
  "We follow Flight, Alberta's early learning framework, which mostly means learning through play.",
  "Lunch and two snacks are made in our own kitchen. We're peanut-free and can handle most other allergies.",
  "The same educators stay with the same room, so kids aren't meeting someone new every week.",
];

export default async function AboutPage() {
  const settings = await getSiteSettings().catch(() => null);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      {/* ---- Story ---- */}
      <h1 className="font-display text-4xl sm:text-5xl">About us</h1>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4 text-[17px] leading-relaxed">
          <p>
            LittleSteps opened in 2021 in a converted office space on Macleod Trail. Priya Sandhu had spent ten years working in larger centres and
            wanted somewhere smaller, where parents knew the people looking after their kids by name.
          </p>
          <p>
            We&apos;re licensed for 36 children across four rooms: infants, toddlers, preschool, and a before and after school group. That&apos;s
            deliberately small. Most of our families work downtown, and a few of them can see our windows from their office.
          </p>
        </div>
        <section className="rounded-xl bg-mist p-5">
          <h2 className="font-bold">How we run things</h2>
          <ul className="mt-3 space-y-2.5 text-[15px] text-ink-soft">
            {HOW_WE_RUN.map((item) => (
              <li key={item} className="border-l-2 border-mint pl-3">
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* ---- Licensing ---- */}
      <section className="mt-12 border-t border-line pt-8">
        <h2 className="font-display text-2xl">Licensing</h2>
        <p className="mt-3 max-w-3xl text-ink-soft">
          {settings?.licence_note ?? "We are a licensed facility-based day care program in Alberta."} Alberta certifies early childhood educators at
          three levels. Level 2 means a one-year certificate in early learning and child care, Level 3 a two-year diploma. Every room here is led
          by a Level 2 or Level 3 educator.
        </p>
      </section>

      {/* ---- Staff ---- */}
      <section className="mt-12 border-t border-line pt-8">
        <h2 className="font-display text-2xl">The team</h2>
        <ul className="mt-6 divide-y divide-line">
          {STAFF_PROFILES.map((person) => (
            <li key={person.name} className="grid gap-3 py-5 sm:grid-cols-[16rem_1fr] sm:gap-8">
              <div className="flex items-center gap-3">
                <Avatar name={person.name} size="lg" />
                <div>
                  <p className="font-bold">{person.name}</p>
                  <p className="text-sm text-ink-soft">{person.role}</p>
                </div>
              </div>
              <div>
                <p>{person.bio}</p>
                <p className="mt-1 text-sm text-ink-soft">
                  {person.certification} · {person.yearsExperience} {person.yearsExperience === 1 ? "year" : "years"} in child care
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
