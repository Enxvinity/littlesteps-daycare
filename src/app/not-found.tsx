/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/not-found.tsx
 *
 * Description:
 * This page is shown whenever someone opens a LittleSteps address that does not
 * exist, such as a mistyped link. Its input is any unmatched URL. Processing
 * renders a friendly message in the site's visual style with the brand mark and
 * offers clear ways forward instead of a blank error. The output is a 404 page
 * with buttons back to the home page and to the Programs & Fees page. It needs
 * no data from the server, so it renders instantly and works even if the
 * database is unavailable.
 */
import { LogoMark } from "@/components/layout/Logo";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <LogoMark className="size-14" />
      <h1 className="mt-6 text-3xl font-extrabold">We could not find that page</h1>
      <p className="mt-2 max-w-md text-ink-soft">The link may be old or mistyped. Let&apos;s get you back on track.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <ButtonLink href="/">Go to the home page</ButtonLink>
        <ButtonLink href="/programs" variant="secondary">
          See programs & fees
        </ButtonLink>
      </div>
    </main>
  );
}
