/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/(auth)/activate/page.tsx
 *
 * Description:
 * This page is the LittleSteps sign-up screen, called "Activate your account"
 * because only people the owner has pre-registered may create an account. Its
 * input is a visit from a parent or staff member who has been told to activate
 * their account. Processing sets the tab title and renders the ActivateForm
 * client component, which performs the actual Supabase Auth sign-up; the
 * database trigger behind it rejects any email that was not invited. The output
 * is a working, invite-only registration page that satisfies the sign-up
 * requirement while keeping account creation under the owner's control.
 */
import type { Metadata } from "next";
import { ActivateForm } from "@/app/(auth)/activate/ActivateForm";

export const metadata: Metadata = { title: "Activate your account" };

export default function ActivatePage() {
  return <ActivateForm />;
}
