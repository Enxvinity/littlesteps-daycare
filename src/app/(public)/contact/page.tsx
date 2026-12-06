/**
 * Author: [TEAMMATE PLACEHOLDER — Track A: Millie Julianne Padua OR Micah Grace Ramos]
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
import { ScaffoldNotice } from "@/components/scaffold/ScaffoldNotice";
import { ContactForm } from "@/app/(public)/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact & FAQ",
  description: "Call, email, or visit LittleSteps in Calgary, and find answers to common questions about care, fees, and enrollment.",
};

// OpenStreetMap embed centred on 800 Macleod Trail SE (Calgary City Hall area).
const MAP_SRC =
  "https://www.openstreetmap.org/export/embed.html?bbox=-114.0640%2C51.0420%2C-114.0520%2C51.0490&layer=mapnik&marker=51.04540%2C-114.05790";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageHeader title="Contact & FAQ" description="Questions about care, fees, or availability? We are happy to help." />

      <div className="grid gap-8 lg:grid-cols-2">
        <ContactForm />
        <iframe title="Map showing the LittleSteps location in Calgary" src={MAP_SRC} className="h-80 w-full rounded-2xl border border-line lg:h-full" loading="lazy" />
      </div>

      {/* TODO (Track A): contact details + FAQ list. */}
      <ScaffoldNotice
        track="A"
        title="Contact & FAQ"
        tasks={[
          "Make the page async; load settings and FAQs together with Promise.all([getSiteSettings(), getPublicFaqs()]).",
          "Show address, clickable phone (tel:) and email (mailto:), and hours from settings.",
          "List FAQs with <details>/<summary> so they work without JavaScript and with screen readers.",
          "Finish ContactForm.tsx (see its TODO) and implement POST /api/contact.",
        ]}
      />
    </div>
  );
}
