/**
 * Author: Micah Grace Ramos (revised by Hardy Ahuja, December 8, 2026)
 * Date: December 5, 2026
 * File: src/app/(public)/contact/page.tsx
 *
 * Description:
 * This Server Component will be the Contact & FAQ page. Its inputs will be the
 * centre's contact settings (getSiteSettings) and the published FAQs
 * (getPublicFaqs), both editable by the owner. Processing will show the
 * address, phone, email, and hours; embed an OpenStreetMap map centred on the
 * centre's location in Calgary; render the ContactForm client component that
 * posts to /api/contact; and list the FAQs as accessible expandable questions.
 * The output will be one page where families can find answers or send a
 * question that lands in the owner's inbox.
 */
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { ContactForm } from "@/app/(public)/contact/ContactForm";
import { getPublicFaqs, getSiteSettings } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Contact & FAQ",
  description: "Call, email, or visit LittleSteps in Calgary, and find answers to common questions about care, fees, and enrollment.",
};

const MAP_SRC =
  "https://www.openstreetmap.org/export/embed.html?bbox=-114.0640%2C51.0420%2C-114.0520%2C51.0490&layer=mapnik&marker=51.04540%2C-114.05790";

// ---- Page: load data on the server, then render ----
export default async function ContactPage() {
  const [settings, faqs] = await Promise.all([getSiteSettings(), getPublicFaqs()]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageHeader title="Contact us" description="The easiest way to see the centre is a tour. Call us, or send a message below and Priya will get back to you within a day." />

      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <div className="flex flex-col gap-6">
          {settings && (
            <dl className="divide-y divide-line rounded-xl border border-line">
              <div className="px-5 py-4">
                <dt className="text-sm text-ink-soft">Address</dt>
                <dd className="mt-0.5 font-semibold">
                  {settings.address_line}, {settings.city}, {settings.province} {settings.postal_code}
                </dd>
                <dd className="mt-1 text-sm text-ink-soft">Across from Olympic Plaza. The City Hall CTrain station is right outside.</dd>
              </div>
              <div className="px-5 py-4">
                <dt className="text-sm text-ink-soft">Phone</dt>
                <dd className="mt-0.5">
                  <a href={`tel:${settings.phone.replace(/[^0-9+]/g, "")}`} className="text-lg font-semibold hover:underline">
                    {settings.phone}
                  </a>
                </dd>
              </div>
              <div className="px-5 py-4">
                <dt className="text-sm text-ink-soft">Email</dt>
                <dd className="mt-0.5">
                  <a href={`mailto:${settings.email}`} className="font-semibold hover:underline">
                    {settings.email}
                  </a>
                </dd>
              </div>
              <div className="px-5 py-4">
                <dt className="text-sm text-ink-soft">Hours</dt>
                <dd className="mt-0.5">{settings.hours}</dd>
              </div>
            </dl>
          )}
          <iframe title="Map showing the LittleSteps location in Calgary" src={MAP_SRC} className="h-64 w-full rounded-xl border border-line" loading="lazy" />
        </div>

        <ContactForm />
      </div>

      <section className="mt-14">
        <h2 className="font-display text-3xl">Questions people ask on tours</h2>
        <div className="mt-4 flex flex-col border-t border-line">
          {faqs.map((faq) => (
            <details key={faq.id} className="group border-b border-line py-4">
              <summary className="cursor-pointer font-bold marker:text-mint-deep">{faq.question}</summary>
              <p className="mt-2 text-[15px] text-ink-soft">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
