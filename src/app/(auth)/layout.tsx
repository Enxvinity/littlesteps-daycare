/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/(auth)/layout.tsx
 *
 * Description:
 * This layout frames the two authentication pages: Sign in (/login) and Activate
 * account (/activate). Its input is the form rendered by each page. Processing
 * centres the form in a white card beside a mint welcome panel on wide screens,
 * collapses to a single column on phones, and keeps a link back to the public
 * website so families never feel stuck. The output is a calm, focused screen
 * that makes it obvious which LittleSteps account area the user is entering.
 */
import Link from "next/link";
import { Logo } from "@/components/layout/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* ---- Welcome panel (desktop) ---- */}
      <section className="hidden flex-col justify-between bg-mint p-12 lg:flex">
        <Logo />
        <div className="max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-ink">Every day, a little step forward.</h2>
          <p className="mt-4 text-lg text-ink">
            Families check daily reports and send absence notices. Educators record attendance in a tap. The office keeps enrollment moving.
          </p>
        </div>
        <p className="text-sm text-ink">LittleSteps Early Learning Centre · Calgary, AB</p>
      </section>

      {/* ---- Form area ---- */}
      <section className="flex flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <span className="lg:hidden">
            <Logo />
          </span>
          <Link href="/" className="ml-auto text-sm font-semibold text-ink-soft hover:text-ink">
            ← Back to website
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children}</div>
      </section>
    </div>
  );
}
