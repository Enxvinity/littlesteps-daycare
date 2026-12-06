/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/(auth)/activate/ActivateForm.tsx
 *
 * Description:
 * This client component lets an invited parent or staff member create their
 * LittleSteps login with Supabase Auth's signUp method. Its inputs are the
 * invited email address, a new password, and the password confirmation.
 * Processing checks that the passwords match and are long enough, calls
 * supabase.auth.signUp with async/await, and translates the database trigger's
 * rejection (email not invited or invitation already used) into plain language;
 * if the project requires email confirmation it tells the user to check their
 * inbox, otherwise it signs them straight in. The output is a new account whose
 * role (parent or staff) and linked children come from the owner's invitation,
 * followed by a redirect to the correct dashboard.
 */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Field, Input } from "@/components/ui/FormControls";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const MIN_PASSWORD_LENGTH = 8;

export function ActivateForm() {
  const router = useRouter();

  // ---- Form state ----
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const passwordTooShort = password.length > 0 && password.length < MIN_PASSWORD_LENGTH;
  const mismatch = confirm.length > 0 && confirm !== password;

  // ---- Submit ----
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (password.length < MIN_PASSWORD_LENGTH || password !== confirm) {
      setError("Please choose a password of at least 8 characters and type it twice.");
      return;
    }

    setSubmitting(true);
    const supabase = createSupabaseBrowserClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
    });

    if (signUpError) {
      setSubmitting(false);
      const message = signUpError.message.toLowerCase();
      if (message.includes("database error") || message.includes("not been invited")) {
        setError("We could not find an invitation for this email, or it has already been used. Please contact the LittleSteps office.");
      } else if (message.includes("already registered")) {
        setError("This email already has an account. Please sign in instead.");
      } else {
        setError(signUpError.message);
      }
      return;
    }

    // Email confirmation enabled in Supabase: no session yet.
    if (!data.session) {
      setSubmitting(false);
      setNotice("Almost done! Check your inbox for a confirmation link, then sign in.");
      return;
    }

    // Signed in: let the proxy route the user to their dashboard.
    router.replace("/login");
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight">Activate your account</h1>
      <p className="mt-2 text-ink-soft">
        Use the email address the LittleSteps office registered for you. Your role and your children are set up from your invitation.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5" noValidate>
        {error && <Alert tone="error">{error}</Alert>}
        {notice && <Alert tone="success">{notice}</Alert>}

        <Field label="Invited email" required>
          {({ id, describedBy }) => (
            <Input id={id} type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} aria-describedby={describedBy} />
          )}
        </Field>

        <Field label="New password" hint="At least 8 characters." error={passwordTooShort ? "Use at least 8 characters." : undefined} required>
          {({ id, describedBy, invalid }) => (
            <Input id={id} type="password" autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
          )}
        </Field>

        <Field label="Confirm password" error={mismatch ? "Passwords do not match." : undefined} required>
          {({ id, describedBy, invalid }) => (
            <Input id={id} type="password" autoComplete="new-password" required value={confirm} onChange={(event) => setConfirm(event.target.value)} aria-describedby={describedBy} invalid={invalid} />
          )}
        </Field>

        <Button type="submit" size="lg" loading={submitting} disabled={!email || !password || !confirm}>
          Create my account
        </Button>
      </form>

      <p className="mt-8 text-sm text-ink-soft">
        Already activated?{" "}
        <Link href="/login" className="font-semibold text-ink underline decoration-mint decoration-2 underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  );
}
