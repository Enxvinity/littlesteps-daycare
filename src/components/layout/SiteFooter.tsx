/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/components/layout/SiteFooter.tsx
 *
 * Description:
 * This Server Component renders the footer shown on every public page. Its input
 * is the centre's contact settings row (name, address, phone, email, hours, and
 * licensing note), loaded from Supabase through the public data helper, which the
 * owner can edit from the dashboard. Processing falls back to safe default text
 * if the settings cannot be loaded so the footer never breaks the page, and lays
 * out quick links, contact details, and hours in a responsive grid. The output
 * is a footer that always reflects the owner's latest contact information.
 */
import Link from "next/link";
import { LogoMark } from "@/components/layout/Logo";
import { getSiteSettings } from "@/lib/public-data";

export async function SiteFooter() {
  // ---- Load settings, but never let a failure break the page ----
  const settings = await getSiteSettings().catch(() => null);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-line bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-8" />
            <span className="text-lg font-extrabold">LittleSteps</span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-ink-soft">
            {settings?.licence_note ?? "Licensed early learning and child care in Calgary, Alberta."}
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-ink">Visit us</h2>
          <address className="mt-3 space-y-1 text-sm not-italic text-ink-soft">
            <p>{settings ? `${settings.address_line}, ${settings.city}, ${settings.province} ${settings.postal_code}` : "Calgary, AB"}</p>
            {settings && (
              <>
                <p>
                  <a className="hover:text-ink" href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}>
                    {settings.phone}
                  </a>
                </p>
                <p>
                  <a className="hover:text-ink" href={`mailto:${settings.email}`}>
                    {settings.email}
                  </a>
                </p>
                <p>{settings.hours}</p>
              </>
            )}
          </address>
        </div>

        <div>
          <h2 className="text-sm font-bold text-ink">Families</h2>
          <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
            <li><Link className="hover:text-ink" href="/programs">Programs & fees</Link></li>
            <li><Link className="hover:text-ink" href="/enroll">Apply or join the waitlist</Link></li>
            <li><Link className="hover:text-ink" href="/contact">Contact & FAQ</Link></li>
            <li><Link className="hover:text-ink" href="/login">Parent & staff sign in</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-ink-soft">© {year} LittleSteps Early Learning Centre · Calgary, Alberta</div>
    </footer>
  );
}
