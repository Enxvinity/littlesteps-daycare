/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/(public)/layout.tsx
 *
 * Description:
 * This layout wraps every public page (Home, Programs & Fees, About & Staff,
 * Contact & FAQ, and Enroll) with the shared site header and footer. Its input
 * is the page content for whichever public route the visitor opened. Processing
 * places the client-side navigation header above the content and the
 * server-rendered footer (with the owner's latest contact details) below it,
 * inside a route group so the URL paths stay clean and the portals can use a
 * completely different frame; pages are cached and refreshed at most once a
 * minute so many visitors can be served without extra database queries. The output is a consistent public website shell
 * that works for anonymous visitors without any sign-in.
 */
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

// Public pages are cached and rebuilt at most once a minute (Incremental Static Regeneration).
export const revalidate = 60;

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
