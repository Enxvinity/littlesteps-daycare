/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/admin/page.tsx
 *
 * Description:
 * This client page is the owner dashboard's overview screen. Its input is the
 * JSON returned by GET /api/admin/overview, loaded with the useApi hook when the
 * page opens. Processing turns the counts into stat tiles (pending applications,
 * waitlist, enrolled children, today's check-ins, unread messages, upcoming
 * absence notices), highlights anything needing attention in coral, and draws a
 * capacity bar per program showing enrolled, pending, and open spots. The
 * output is a one-glance summary of the centre with shortcuts to the screens
 * where the owner can act on each number.
 */
"use client";

import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardTitle, PageHeader, StatTile } from "@/components/ui/Card";
import { Alert, Badge, LoadingBlock } from "@/components/ui/Feedback";
import { useApi } from "@/hooks/useApi";
import type { OverviewStats } from "@/types/api";

export default function AdminOverviewPage() {
  const { data, error, loading } = useApi<OverviewStats>("/api/admin/overview");

  return (
    <>
      <PageHeader
        title="Good to see you"
        description="Here is what is happening at LittleSteps today."
        actions={
          <>
            <ButtonLink href="/staff" variant="secondary" size="sm">
              Open attendance board
            </ButtonLink>
            <ButtonLink href="/admin/applications" size="sm">
              Review applications
            </ButtonLink>
          </>
        }
      />

      {error && <Alert tone="error">{error}</Alert>}
      {loading && !data && <LoadingBlock label="Loading overview" />}

      {data && (
        <div className="space-y-6">
          {/* ---- Headline numbers ---- */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <Link href="/admin/applications">
              <StatTile label="Pending applications" value={data.pendingApplications} tone={data.pendingApplications > 0 ? "alert" : "default"} />
            </Link>
            <Link href="/admin/waitlist">
              <StatTile label="On the waitlist" value={data.waitlistTotal} />
            </Link>
            <StatTile label="Enrolled children" value={data.enrolledChildren} tone="good" />
            <Link href="/staff">
              <StatTile label="Checked in today" value={data.checkedInToday} />
            </Link>
            <Link href="/admin/messages">
              <StatTile label="Unread messages" value={data.unreadMessages} tone={data.unreadMessages > 0 ? "alert" : "default"} />
            </Link>
            <Link href="/staff/absences">
              <StatTile label="Upcoming absences" value={data.upcomingAbsences} />
            </Link>
          </div>

          {/* ---- Capacity per program ---- */}
          <Card>
            <CardTitle action={<ButtonLink href="/admin/content" variant="ghost" size="sm">Edit programs</ButtonLink>}>Program capacity</CardTitle>
            <ul className="divide-y divide-line">
              {data.programs.map((program) => {
                const enrolledPct = program.capacity ? Math.min(100, (program.enrolled / program.capacity) * 100) : 0;
                const pendingPct = program.capacity ? Math.min(100 - enrolledPct, (program.pending / program.capacity) * 100) : 0;
                return (
                  <li key={program.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold">{program.name}</p>
                      <div className="flex items-center gap-2 text-sm text-ink-soft">
                        <span>
                          {program.enrolled}/{program.capacity} enrolled
                        </span>
                        {program.openSpots > 0 ? <Badge tone="mint">{program.openSpots} open</Badge> : <Badge tone="coral">Full</Badge>}
                        {program.waitlist > 0 && <Badge tone="outline">{program.waitlist} waiting</Badge>}
                      </div>
                    </div>
                    <div
                      className="mt-2 flex h-3 overflow-hidden rounded-full bg-mist"
                      role="img"
                      aria-label={`${program.enrolled} enrolled, ${program.pending} pending, out of ${program.capacity}`}
                    >
                      <div className="h-full bg-ink" style={{ width: `${enrolledPct}%` }} />
                      <div className="h-full bg-mint" style={{ width: `${pendingPct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 flex flex-wrap gap-4 text-xs text-ink-soft">
              <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-ink" aria-hidden /> Enrolled</span>
              <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-mint" aria-hidden /> Pending review</span>
              <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-mist ring-1 ring-line" aria-hidden /> Open</span>
            </p>
          </Card>
        </div>
      )}
    </>
  );
}
