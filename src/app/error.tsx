/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/error.tsx
 *
 * Description:
 * This client component is the application-wide error boundary. Its inputs are
 * the unexpected error thrown while rendering a page and a reset function
 * supplied by Next.js. Processing logs the error to the browser console for
 * debugging, hides technical details from families, and offers a "Try again"
 * button that re-renders the failed section without a full page reload. The
 * output is a calm fallback screen instead of a broken page.
 */
"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl font-extrabold">Something went wrong</h1>
      <p className="mt-2 max-w-md text-ink-soft">Please try again. If it keeps happening, call the centre and we will help right away.</p>
      <div className="mt-6 flex gap-2">
        <Button onClick={reset}>Try again</Button>
        <ButtonLink href="/" variant="secondary">
          Home
        </ButtonLink>
      </div>
    </main>
  );
}
