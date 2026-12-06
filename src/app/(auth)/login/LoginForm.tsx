/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/(auth)/login/LoginForm.tsx
 *
 * Description:
 * This client component is the interactive sign-in form for every LittleSteps
 * account. Its inputs are the email address and password typed by the user and
 * the optional page they were trying to reach before signing in. Processing
 * keeps the fields in React state, calls Supabase Auth's signInWithPassword with
 * async/await, shows a friendly message for wrong credentials, and on success
 * navigates with the Next.js router so the new session cookies reach the server;
 * the proxy then routes owners to /admin, staff to /staff, and parents to
 * /portal (or to the original page if their role allows it). The output is
 * either a signed-in user on the right dashboard or a clear error message.
 */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Field, Input } from "@/components/ui/FormControls";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function LoginForm({ nextPath }: { nextPath: string | null }) {
  const router = useRouter();

  // ---- Form state ----
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // ---- Submit ----
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const supabase = createSupabaseBrowserClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (signInError) {
      setSubmitting(false);
      setError(
        signInError.message.toLowerCase().includes("invalid")
          ? "That email and password do not match our records."
          : signInError.message,
      );
      return;
    }

    // The proxy sees the new cookies and sends each role to its own home page.
    const safeNext = nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/login";
    router.replace(safeNext);
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight">Welcome back</h1>
      <p className="mt-2 text-ink-soft">Sign in to see daily reports, record attendance, or manage enrollment.</p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5" noValidate>
        {error && <Alert tone="error">{error}</Alert>}

        <Field label="Email" required>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>

        <Field label="Password" required>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-describedby={describedBy}
              invalid={invalid}
            />
          )}
        </Field>

        <Button type="submit" size="lg" loading={submitting} disabled={!email || !password}>
          Sign in
        </Button>
      </form>

      <p className="mt-8 text-sm text-ink-soft">
        Received an invitation from LittleSteps?{" "}
        <Link href="/activate" className="font-semibold text-ink underline decoration-mint decoration-2 underline-offset-4">
          Activate your account
        </Link>
      </p>
    </div>
  );
}
