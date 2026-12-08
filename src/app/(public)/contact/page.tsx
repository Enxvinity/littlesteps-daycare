/**
 * Author: Micah Grace Ramos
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

export default async function ContactPage() {
  const [settings, faqs] = await Promise.all([getSiteSettings(), getPublicFaqs()]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageHeader title="Contact us" description="Questions, or want to book a tour? Call, email, or send a message and we’ll reply within one business day." />

      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <div className="flex flex-col gap-6">
          {settings && (
            <div className="flex flex-col gap-5 rounded-2xl bg-ink p-7 text-white">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-mint">Visit</p>
                <p className="mt-1">
                  {settings.address_line}
                  <br />
                  {settings.city}, {settings.province} {settings.postal_code}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-mint">Call</p>
                <a href={`tel:${settings.phone.replace(/[^0-9+]/g, "")}`} className="text-xl font-bold hover:text-mint">
                  {settings.phone}
                </a>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-mint">Email</p>
                <a href={`mailto:${settings.email}`} className="font-semibold hover:text-mint">
                  {settings.email}
                </a>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-mint">Hours</p>
                <p className="mt-1 text-line">{settings.hours}</p>
              </div>
            </div>
          )}
          <iframe title="Map showing the LittleSteps location in Calgary" src={MAP_SRC} className="h-64 w-full rounded-2xl border border-line" loading="lazy" />
        </div>

        <ContactForm />
      </div>

      <section className="mt-14">
        <h2 className="text-3xl font-extrabold tracking-tight">Frequently asked questions</h2>
        <div className="mt-5 flex flex-col gap-3">
          {faqs.map((faq) => (
            <details key={faq.id} className="group rounded-2xl border border-line px-5 py-4">
              <summary className="cursor-pointer font-bold marker:text-mint-deep">{faq.question}</summary>
              <p className="mt-2 text-[15px] text-ink-soft">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
