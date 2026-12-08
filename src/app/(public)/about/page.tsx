/**
 * Author: Micah Grace Ramos
 * Date: December 5, 2026
 * File: src/app/(public)/about/page.tsx
 *
 * Description:
 * This Server Component will be the About & Staff page. Its inputs will be the
 * educator profiles in src/content/staff-profiles.ts and the centre's licensing
 * note from getSiteSettings. Processing will tell the LittleSteps story and
 * approach to care, explain licensing and what Alberta certification levels
 * mean for families, and render each educator as a card with an initials
 * avatar, role, certification, experience, and short bio in a responsive grid.
 * The output will be a page that builds trust with prospective parents.
 */
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { STAFF_PROFILES } from "@/content/staff-profiles";
import { getSiteSettings } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "About & Staff",
  description: "Meet the LittleSteps educators and learn about our licensing and approach to early learning.",
};

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageHeader title="About LittleSteps" description="A small, licensed Calgary centre where every educator knows every child by name." />

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl bg-mist p-7">
          <h2 className="text-xl font-extrabold">Our story</h2>
          <p className="mt-2 text-ink-soft">
            Priya Sandhu opened LittleSteps to give Calgary families a centre that feels like an extension of home: small groups, familiar
            faces, and parents who always know how the day went.
          </p>
        </section>
        <section className="rounded-2xl bg-mist p-7">
          <h2 className="text-xl font-extrabold">Our approach</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-soft">
            <li>Play-based learning guided by Flight, Alberta’s early learning curriculum framework</li>
            <li>Outdoor time every day, in every season</li>
            <li>Small ratios so every child is known by name</li>
          </ul>
        </section>
      </div>

      {settings && (
        <section className="mt-6 rounded-2xl border-2 border-mint p-6">
          <h2 className="text-lg font-extrabold">Licensing</h2>
          <p className="mt-1 text-ink-soft">{settings.licence_note}</p>
        </section>
      )}

      <h2 className="mt-14 text-3xl font-extrabold tracking-tight">Meet our educators</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {STAFF_PROFILES.map((person) => (
          <article key={person.name} className="flex gap-4 rounded-2xl border border-line p-5">
            <Avatar name={person.name} size="lg" />
            <div className="min-w-0">
              <h3 className="text-lg font-extrabold">{person.name}</h3>
              <p className="text-sm font-bold text-mint-deep">{person.role}</p>
              <p className="mt-1 text-xs text-ink-soft">
                {person.certification} · {person.yearsExperience} years
              </p>
              <p className="mt-2 text-[15px] text-ink-soft">{person.bio}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
