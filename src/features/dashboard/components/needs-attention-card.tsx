"use client"

import { ArrowRight, CircleCheck, Inbox, RotateCcw } from "lucide-react"
import Link from "next/link"
import { EmptyState, ErrorState } from "@/components/shared/empty-state"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useMyLoans } from "@/features/api/dashboard/my-loans"
import { useMyWork } from "@/features/api/dashboard/my-work"
import type { MyLoan, MyWork } from "@/features/api/types/dashboard/dashboard.types"
import { useNow } from "@/hooks/use-now"
import { cn } from "@/lib/utils"
import { amountKobo, openApplications } from "../utils/totals"
import { WaitingRow } from "./needs-attention/waiting-row"
import { WorkTile, type WorkTileProps } from "./needs-attention/work-tile"

/** How many of the waiting applications the card lists; the rest are in the queue. */
const LISTED = 4

/** What waits at the person's stage, then what was sent back to them, as tiles. */
function workTiles(work: MyWork): WorkTileProps[] {
  const stage = work.stages[0]
  return [
    {
      label: "Waiting for you",
      icon: Inbox,
      tone: "accent",
      count: work.awaiting.count,
      amount: amountKobo(work.awaiting.total_amount),
      href: "/applications",
      onNavigate: stage ? () => openApplications({ stage: stage.stage, status: "ACTIVE" }) : undefined,
    },
    {
      label: "Returned to you",
      icon: RotateCcw,
      tone: "warning",
      count: work.returned.count,
      amount: amountKobo(work.returned.total_amount),
      href: "/my-work",
    },
  ]
}

/** The applications waiting longest: the ones that last moved earliest. */
function longestWaiting(loans: MyLoan[]) {
  return [...loans].sort((a, b) => a.updated_at.localeCompare(b.updated_at)).slice(0, LISTED)
}

/** The link to the whole queue, when the card lists only some of it. */
function QueueLink({ work }: { work: MyWork }) {
  const stage = work.stages[0]
  return (
    <Link
      href="/applications"
      onClick={stage ? () => openApplications({ stage: stage.stage, status: "ACTIVE" }) : undefined}
      className="group mt-auto flex items-center justify-between rounded-lg px-2 py-2 text-sm font-medium text-primary hover:bg-primary/5"
    >
      Open your queue ({work.awaiting.count})
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  )
}

/**
 * What needs the signed-in person now: how much waits at their stage and was returned to them, then the applications
 * that have waited longest, coloured once they're slow. Roles without a stage are told nothing waits on them.
 */
export function NeedsAttentionCard({ className }: { className?: string }) {
  const now = useNow(60_000)
  const work = useMyWork()
  const waiting = useMyLoans({ page: 1, page_size: 20, involvement: ["AWAITING"], status: ["ACTIVE"] })
  const hasStage = Boolean(work.data && work.data.stages.length > 0)
  // Only a role that holds a stage has applications waiting on it.
  const loans = hasStage && waiting.data ? longestWaiting(waiting.data.results) : []
  const hasMore = Boolean(work.data && work.data.awaiting.count > loans.length)

  return (
    <Card className={cn("gap-4", className)}>
      <CardHeader>
        <CardTitle>Needs attention</CardTitle>
        <CardDescription>What&apos;s waiting on you right now</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5">
        {work.error && <ErrorState error={work.error} onRetry={() => work.refetch()} size="sm" />}
        {work.isPending && <Skeleton className="h-64 w-full" />}
        {work.data && !hasStage && (
          <EmptyState
            size="sm"
            icon={<CircleCheck aria-hidden />}
            title="You're all caught up"
            description="Your role doesn't hold a stage, so nothing waits on you."
          />
        )}
        {work.data && hasStage && (
          <div className="grid grid-cols-2 gap-3">
            {workTiles(work.data).map((tile) => (
              <WorkTile key={tile.label} {...tile} />
            ))}
          </div>
        )}
        {work.data && hasStage && loans.length === 0 && !waiting.isPending && (
          <EmptyState
            size="sm"
            icon={<CircleCheck aria-hidden />}
            title="You're all caught up"
            description="Nothing is waiting at your stage."
          />
        )}
        {loans.length > 0 && (
          <div>
            <div className="mb-1 text-xs font-medium text-muted-foreground">Waiting longest</div>
            <ul className="divide-y divide-border/70">
              {loans.map((loan) => (
                <WaitingRow key={loan.id} loan={loan} now={now} />
              ))}
            </ul>
          </div>
        )}
        {work.data && hasMore && <QueueLink work={work.data} />}
      </CardContent>
    </Card>
  )
}
