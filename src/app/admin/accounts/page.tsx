/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/admin/accounts/page.tsx
 *
 * Description:
 * This Server Component is the entry point for the owner's account management
 * screen. Its inputs are optional query parameters (email, name, and child)
 * that the applications page adds after approving a family, so the new parent's
 * details can be pre-filled. Processing awaits and sanitises those parameters,
 * sets the page title, and passes them to the AccountsManager client component,
 * which does the interactive work. The output is the accounts screen, ready to
 * invite or create the approved family's parent account in one step.
 */
import type { Metadata } from "next";
import { AccountsManager } from "@/app/admin/accounts/AccountsManager";

export const metadata: Metadata = { title: "Accounts" };

type SearchParams = Promise<{ email?: string; name?: string; child?: string }>;

export default async function AccountsPage({ searchParams }: { searchParams: SearchParams }) {
  const { email, name, child } = await searchParams;
  return <AccountsManager prefill={{ email: email ?? "", name: name ?? "", childId: child ?? "" }} />;
}
