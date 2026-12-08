/**
 * Author: Millie Julianne Padua
 * Date: December 5, 2026
 * File: src/app/portal/announcements/AnnouncementList.tsx
 *
 * Description:
 * This page is for the list of announcements and its configurations (sorting, alerts, pinned, etc)
 * Will also show the message "no announcements yet" if there is none
 */

"use client";
 
import { Card, EmptyState } from "@/components/ui/Card";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { useApi } from "@/hooks/useApi";
import { formatDateTime } from "@/lib/format";
import type { AnnouncementWithAuthor } from "@/types/api";
 
export function AnnouncementList() {
  const { data, loading, error } = useApi<AnnouncementWithAuthor[]>("/api/announcements");
 
  if (loading) return <LoadingBlock label="Loading announcements" />;
  if (error) return <Alert tone="error">{error}</Alert>;
  if (!data || data.length === 0) {
    return <EmptyState title="No announcements yet" description="News from the centre will appear here." />;
  }
 
  // Pinned first, then newest first
  const sorted = [...data].sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
    return b.published_at.localeCompare(a.published_at);
  });
 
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