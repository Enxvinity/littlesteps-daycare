/**
 * Author: Millie Julianne Padua
 * Date: December 5, 2026
 * File: src/app/portal/announcements/AnnouncementList.tsx
 *
 * Description:
 * This client component lists the centre's announcements for parents. Its input
 * is the JSON array returned by GET /api/announcements, loaded with the useApi
 * hook. Processing sorts pinned announcements to the top and then orders the
 * rest newest first. Each announcement is shown with its title, a Pinned badge
 * when needed, the date and author, and the message with its line breaks kept.
 * The output is a list of cards, or a friendly message when there are no
 * announcements yet.
 */

"use client";

import { Card, EmptyState } from "@/components/ui/Card";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { useApi } from "@/hooks/useApi";
import { formatDateTime } from "@/lib/format";
import type { AnnouncementWithAuthor } from "@/types/api";

export function AnnouncementList() {
  // ---- Load announcements ----
  const { data, loading, error } = useApi<AnnouncementWithAuthor[]>("/api/announcements");

  if (loading) return <LoadingBlock label="Loading announcements" />;
  if (error) return <Alert tone="error">{error}</Alert>;
  if (!data || data.length === 0) {
    return <EmptyState title="No announcements yet" description="News from the centre will appear here." />;
  }

  // ---- Pinned first, then newest first ----
  const sorted = [...data].sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
    return b.published_at.localeCompare(a.published_at);
  });

  // ---- Announcement cards ----
  return (
    <div className="flex flex-col gap-4">
      {sorted.map((item) => (
        <Card key={item.id} as="article">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-ink">{item.title}</h2>
            {item.is_pinned && <Badge tone="mint">Pinned</Badge>}
          </div>
          <p className="mb-3 text-sm text-ink-soft">
            {formatDateTime(item.published_at)}
            {item.author_name && ` · ${item.author_name}`}
          </p>
          <p className="whitespace-pre-line text-ink">{item.body}</p>
        </Card>
      ))}
    </div>
  );
}
