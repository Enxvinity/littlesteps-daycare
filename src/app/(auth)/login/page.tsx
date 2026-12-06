/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/(auth)/login/page.tsx
 *
 * Description:
 * This page renders the sign-in screen used by parents, staff, and the owner.
 * It is a Server Component whose only input is the optional ?next= query
 * parameter, which the request proxy adds when someone opens a protected page
 * before signing in. Processing awaits the search parameters, passes that value
 * to the interactive LoginForm client component, and sets the browser tab title. The output is the sign-in page; after
 * a successful sign-in the request proxy sends each user to the correct
 * dashboard for their role.
 */
import type { Metadata } from "next";
import { LoginForm } from "@/app/(auth)/login/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <LoginForm nextPath={next ?? null} />;
}
