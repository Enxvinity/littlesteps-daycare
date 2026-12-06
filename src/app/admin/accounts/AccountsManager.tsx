/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/admin/accounts/AccountsManager.tsx
 *
 * Description:
 * This client component is the owner's tool for creating and managing staff and
 * parent accounts. Its inputs are the accounts payload from GET
 * /api/admin/accounts (profiles, linked children, unused invitations, the
 * enrolled-children list, and whether the service-role key is configured), any
 * pre-filled values from an approved application, and the owner's form entries.
 * Processing lets the owner either send an invitation (the person then signs up
 * at /activate) or create the login directly with a temporary password, select
 * which children a parent may see, link or unlink children later, cancel unused
 * invitations, and delete accounts, sending POST, PATCH, and DELETE requests and
 * reloading after each one. The output is an accurate list of everyone who can
 * sign in and exactly which children each parent can view.
 */
"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle, EmptyState, PageHeader } from "@/components/ui/Card";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Avatar } from "@/components/ui/Avatar";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { Checkbox, Field, Input, Select, firstError } from "@/components/ui/FormControls";
import { useApi } from "@/hooks/useApi";
import { ApiClientError, apiRequest, errorMessage } from "@/lib/api-client";
import { formatDateTime } from "@/lib/format";
import { ROLE_LABEL } from "@/lib/roles";
import type { AccountsPayload } from "@/types/api";

type Prefill = { email: string; name: string; childId: string };
type Mode = "invite" | "create";

export function AccountsManager({ prefill }: { prefill: Prefill }) {
  const { data, error, loading, reload } = useApi<AccountsPayload>("/api/admin/accounts");

  // ---- New account form state ----
  const [mode, setMode] = useState<Mode>("invite");
  const [role, setRole] = useState<"parent" | "staff">("parent");
  const [fullName, setFullName] = useState(prefill.name);
  const [email, setEmail] = useState(prefill.email);
  const [password, setPassword] = useState("");
  const [childIds, setChildIds] = useState<string[]>(prefill.childId ? [prefill.childId] : []);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>();
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [linkChoice, setLinkChoice] = useState<Record<string, string>>({});

  function toggleChild(id: string) {
    setChildIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  // ---- Create / invite ----
  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    setFieldErrors(undefined);
    try {
      await apiRequest("/api/admin/accounts", "POST", {
        mode,
        role,
        fullName,
        email,
        childIds: role === "parent" ? childIds : [],
        password: mode === "create" ? password : undefined,
      });
      setFeedback({
        tone: "success",
        text:
          mode === "invite"
            ? `Invitation saved. Ask ${fullName} to visit /activate and sign up with ${email}.`
            : `Account created. ${fullName} can sign in now with the temporary password you set.`,
      });
      setFullName("");
      setEmail("");
      setPassword("");
      setChildIds([]);
      reload();
    } catch (caught) {
      if (caught instanceof ApiClientError) setFieldErrors(caught.fieldErrors);
      setFeedback({ tone: "error", text: errorMessage(caught) });
    } finally {
      setSubmitting(false);
    }
  }

  // ---- Generic runner for list actions ----
  async function run(action: () => Promise<unknown>, successText: string) {
    setFeedback(null);
    try {
      await action();
      setFeedback({ tone: "success", text: successText });
      reload();
    } catch (caught) {
      setFeedback({ tone: "error", text: errorMessage(caught) });
    }
  }

  const childName = (id: string) => {
    const child = data?.children.find((item) => item.id === id);
    return child ? `${child.first_name} ${child.last_name}` : "Unknown child";
  };

  return (
    <>
      <PageHeader title="Accounts" description="Only people you add here can sign in. Parents only ever see the children you link to them." />

      {feedback && (
        <div className="mb-5">
          <Alert tone={feedback.tone} onDismiss={() => setFeedback(null)}>
            {feedback.text}
          </Alert>
        </div>
      )}
      {error && <Alert tone="error">{error}</Alert>}
      {loading && !data && <LoadingBlock label="Loading accounts" />}

      {data && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,420px)_1fr]">
          {/* ---- New account form ---- */}
          <Card className="h-fit">
            <CardTitle>Add a person</CardTitle>
            <form onSubmit={handleCreate} className="space-y-4" noValidate>
              <fieldset className="grid grid-cols-2 gap-2">
                <legend className="mb-1.5 text-sm font-semibold">How should they get access?</legend>
                {(["invite", "create"] as Mode[]).map((option) => (
                  <label
                    key={option}
                    className={`cursor-pointer rounded-xl border px-3 py-2.5 text-sm ${mode === option ? "border-ink bg-mint-soft font-semibold" : "border-line"}`}
                  >
                    <input type="radio" name="mode" value={option} checked={mode === option} onChange={() => setMode(option)} className="sr-only" />
                    {option === "invite" ? "Invite (they sign up)" : "Create login now"}
                  </label>
                ))}
              </fieldset>

              {mode === "create" && !data.serviceRoleConfigured && (
                <Alert tone="warning">Creating a login directly needs SUPABASE_SERVICE_ROLE_KEY in .env.local. Invitations work without it.</Alert>
              )}

              <Field label="Role" required>
                {({ id }) => (
                  <Select id={id} value={role} onChange={(event) => setRole(event.target.value as "parent" | "staff")}>
                    <option value="parent">Parent / guardian</option>
                    <option value="staff">Educator (staff)</option>
                  </Select>
                )}
              </Field>

              <Field label="Full name" error={firstError(fieldErrors, "fullName")} required>
                {({ id, invalid, describedBy }) => <Input id={id} value={fullName} onChange={(event) => setFullName(event.target.value)} invalid={invalid} aria-describedby={describedBy} />}
              </Field>

              <Field label="Email" error={firstError(fieldErrors, "email")} required>
                {({ id, invalid, describedBy }) => (
                  <Input id={id} type="email" value={email} onChange={(event) => setEmail(event.target.value)} invalid={invalid} aria-describedby={describedBy} />
                )}
              </Field>

              {mode === "create" && (
                <Field label="Temporary password" hint="At least 8 characters. Share it privately." error={firstError(fieldErrors, "password")} required>
                  {({ id, invalid, describedBy }) => (
                    <Input id={id} type="text" autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} invalid={invalid} aria-describedby={describedBy} />
                  )}
                </Field>
              )}

              {role === "parent" && (
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold">Children this parent can see</legend>
                  {data.children.length === 0 ? (
                    <p className="text-sm text-ink-soft">No enrolled children yet.</p>
                  ) : (
                    <div className="max-h-56 space-y-2 overflow-y-auto rounded-xl border border-line p-3">
                      {data.children.map((child) => (
                        <Checkbox
                          key={child.id}
                          label={`${child.first_name} ${child.last_name} · ${child.program_name}`}
                          checked={childIds.includes(child.id)}
                          onChange={() => toggleChild(child.id)}
                        />
                      ))}
                    </div>
                  )}
                </fieldset>
              )}

              <Button type="submit" className="w-full" loading={submitting} disabled={!fullName || !email}>
                {mode === "invite" ? "Save invitation" : "Create account"}
              </Button>
            </form>
          </Card>

          <div className="space-y-6">
            {/* ---- Pending invitations ---- */}
            <Card>
              <CardTitle action={<Badge tone="outline">{data.pendingInvites.length}</Badge>}>Waiting to sign up</CardTitle>
              {data.pendingInvites.length === 0 ? (
                <p className="text-sm text-ink-soft">No open invitations.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {data.pendingInvites.map((invite) => (
                    <li key={invite.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div>
                        <p className="font-semibold">
                          {invite.full_name} <Badge tone="gray">{ROLE_LABEL[invite.role]}</Badge>
                        </p>
                        <p className="text-sm text-ink-soft">
                          {invite.email} · invited {formatDateTime(invite.created_at)}
                          {invite.child_ids.length > 0 && ` · ${invite.child_ids.map(childName).join(", ")}`}
                        </p>
                      </div>
                      <ConfirmButton label="Cancel" onConfirm={() => run(() => apiRequest(`/api/admin/invites/${invite.id}`, "DELETE"), "Invitation cancelled.")} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* ---- Active accounts ---- */}
            <Card>
              <CardTitle action={<Badge tone="outline">{data.accounts.length}</Badge>}>People who can sign in</CardTitle>
              {data.accounts.length === 0 ? (
                <EmptyState title="No accounts yet" />
              ) : (
                <ul className="divide-y divide-line">
                  {data.accounts.map((account) => {
                    const linkable = data.children.filter((child) => !account.children.some((linked) => linked.id === child.id));
                    return (
                      <li key={account.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={account.full_name} />
                            <div>
                              <p className="font-semibold">
                                {account.full_name}{" "}
                                <Badge tone={account.role === "owner" ? "mint" : account.role === "staff" ? "outline" : "gray"}>{ROLE_LABEL[account.role]}</Badge>
                              </p>
                              <p className="text-sm text-ink-soft">{account.email}</p>
                            </div>
                          </div>
                          {account.role !== "owner" && (
                            <ConfirmButton
                              label="Delete"
                              onConfirm={() => run(() => apiRequest(`/api/admin/accounts/${account.id}`, "DELETE"), `${account.full_name}'s account was deleted.`)}
                            />
                          )}
                        </div>

                        {/* ---- Parent child links ---- */}
                        {account.role === "parent" && (
                          <div className="mt-3 flex flex-wrap items-center gap-2 pl-13">
                            {account.children.map((child) => (
                              <span key={child.id} className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1 text-sm">
                                {child.name}
                                <button
                                  type="button"
                                  className="text-ink-soft hover:text-coral-deep"
                                  aria-label={`Unlink ${child.name}`}
                                  onClick={() =>
                                    run(
                                      () => apiRequest(`/api/admin/accounts/${account.id}`, "PATCH", { childId: child.id, action: "unlink" }),
                                      `${child.name} unlinked from ${account.full_name}.`,
                                    )
                                  }
                                >
                                  ✕
                                </button>
                              </span>
                            ))}
                            {linkable.length > 0 && (
                              <span className="inline-flex items-center gap-2">
                                <Select
                                  aria-label={`Link a child to ${account.full_name}`}
                                  className="w-auto text-sm"
                                  value={linkChoice[account.id] ?? ""}
                                  onChange={(event) => setLinkChoice((current) => ({ ...current, [account.id]: event.target.value }))}
                                >
                                  <option value="">Link a child…</option>
                                  {linkable.map((child) => (
                                    <option key={child.id} value={child.id}>
                                      {child.first_name} {child.last_name}
                                    </option>
                                  ))}
                                </Select>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  disabled={!linkChoice[account.id]}
                                  onClick={() =>
                                    run(
                                      () => apiRequest(`/api/admin/accounts/${account.id}`, "PATCH", { childId: linkChoice[account.id], action: "link" }),
                                      "Child linked.",
                                    ).then(() => setLinkChoice((current) => ({ ...current, [account.id]: "" })))
                                  }
                                >
                                  Link
                                </Button>
                              </span>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
