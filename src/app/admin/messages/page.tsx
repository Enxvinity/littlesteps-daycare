/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/admin/messages/page.tsx
 *
 * Description:
 * This client page is the owner's inbox for messages sent through the public
 * Contact form. Its input is the message list from GET /api/admin/messages and
 * the owner's clicks on each message. Processing shows unread messages first
 * with a coral marker, opens a message to read the full text, sends a PATCH
 * request to mark it read or unread, sends DELETE to remove it, and offers a
 * reply link that opens the owner's email app with the subject filled in (no
 * email is sent by the app itself in this phase). The output is a tidy inbox
 * that keeps every family enquiry visible until the owner deals with it.
 */
"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, EmptyState, PageHeader } from "@/components/ui/Card";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { useApi } from "@/hooks/useApi";
import { apiRequest, errorMessage } from "@/lib/api-client";
import { formatDateTime } from "@/lib/format";
import type { ContactMessageRow } from "@/types/database";

export default function MessagesPage() {
  const { data, error, loading, reload } = useApi<ContactMessageRow[]>("/api/admin/messages");
  const [openId, setOpenId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // ---- Mark read when opened ----
  async function open(message: ContactMessageRow) {
    setOpenId(openId === message.id ? null : message.id);
    if (!message.is_read) await setRead(message, true);
  }

  async function setRead(message: ContactMessageRow, isRead: boolean) {
    setActionError(null);
    try {
      await apiRequest(`/api/admin/messages/${message.id}`, "PATCH", { isRead });
      reload();
    } catch (caught) {
      setActionError(errorMessage(caught));
    }
  }

  async function remove(message: ContactMessageRow) {
    setActionError(null);
    try {
      await apiRequest(`/api/admin/messages/${message.id}`, "DELETE");
      setOpenId(null);
      reload();
    } catch (caught) {
      setActionError(errorMessage(caught));
    }
  }

  const unread = data?.filter((message) => !message.is_read).length ?? 0;

  return (
    <>
      <PageHeader title="Messages" description={data ? `${unread} unread · ${data.length} total from the website contact form` : "Questions sent from the website contact form."} />

      <div className="space-y-3">
        {actionError && <Alert tone="error">{actionError}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
        {loading && !data && <LoadingBlock label="Loading messages" />}
        {data && data.length === 0 && <EmptyState title="Inbox is empty" description="Messages sent from the Contact page will appear here." />}

        {data?.map((message) => (
          <Card key={message.id} as="article" className={message.is_read ? "" : "border-l-4 border-l-coral"}>
            <button type="button" onClick={() => open(message)} className="flex w-full flex-wrap items-start justify-between gap-2 text-left" aria-expanded={openId === message.id}>
              <div>
                <p className="font-semibold">
                  {message.subject} {!message.is_read && <Badge tone="coral">New</Badge>}
                </p>
                <p className="text-sm text-ink-soft">
                  {message.name} · {message.email}
                  {message.phone ? ` · ${message.phone}` : ""}
                </p>
              </div>
              <span className="text-xs text-ink-soft">{formatDateTime(message.created_at)}</span>
            </button>

            {openId === message.id && (
              <div className="mt-4 border-t border-line pt-4">
                <p className="whitespace-pre-line">{message.message}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <ButtonLink size="sm" href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}>
                    Reply by email
                  </ButtonLink>
                  <Button size="sm" variant="secondary" onClick={() => setRead(message, !message.is_read)}>
                    Mark as {message.is_read ? "unread" : "read"}
                  </Button>
                  <ConfirmButton label="Delete" onConfirm={() => remove(message)} />
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
