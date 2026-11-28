"use client"

import { ChevronRight, CircleCheck, Inbox, RotateCcw, type LucideIcon } from "lucide-react"
import Link from "next/link"
import { EmptyState, ErrorState } from "@/components/shared/empty-state"
import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { MoneyText } from "@/components/shared/money-text"
import { TONE_TILE, type Tone } from "@/components/shared/tone"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useMyLoans } from "@/features/api/dashboard/my-loans"
import { useMyWork } from "@/features/api/dashboard/my-work"
import type { MyLoan, MyWork } from "@/features/api/types/dashboard/dashboard.types"
import { formatRelative } from "@/lib/format/date"
import { pluralize } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { amountKobo, openApplications } from "../utils/totals"

/** How many of the waiting applications the card lists; the rest are a click away. */
const LISTED = 4

interface Alert {
  id: string
  icon: LucideIcon
  tone: Tone
  title: string
  description: string
  href: string
  onNavigate?: () => void
}

/** What needs the person now: work returned to them first, then what's waiting at their stage. */
function alertsFor(work: MyWork): Alert[] {
  const stage = work.stages[0]
  const alerts: Alert[] = []
  if (work.returned.count > 0) {
    alerts.push({
      id: "returned",
      icon: RotateCcw,
      tone: "warning",
      title: `${pluralize(work.returned.count, "application")} returned to you`,
      description: "Sent back for another look.",
      href: "/my-work",
    })
  }
  if (stage && work.awaiting.count > 0) {
    alerts.push({
      id: "awaiting",
      icon: Inbox,
      tone: "accent",
      title: `${pluralize(work.awaiting.count, "application")} waiting at ${stage.stage_label.toLowerCase()}`,
      description: "Ready for you to pick up.",
      href: "/applications",
      onNavigate: () => openApplications({ stage: stage.stage, status: "ACTIVE" }),
    })
  }
  return alerts
}

/** The applications waiting longest, by when they last changed. */
function longestWaiting(loans: MyLoan[]) {
  return [...loans].sort((a, b) => a.updated_at.localeCompare(b.updated_at)).slice(0, LISTED)
}

/** One alert: a tinted icon, what it is, and a link to the list behind it. */
function AlertRow({ alert }: { alert: Alert }) {
  return (
    <Link
      href={alert.href}
      onClick={alert.onNavigate}
      className="group flex items-center gap-3 rounded-xl border px-3.5 py-3 transition-colors hover:bg-muted/50"
    >
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", TONE_TILE[alert.tone])}>
        <alert.icon className="size-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{alert.title}</span>
        <span className="block text-xs text-muted-foreground">{alert.description}</span>
      </span>
      <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}

/** One waiting application: who, which, how much, and how long since it last moved. */
function WaitingRow({ loan }: { loan: MyLoan }) {
  return (
    <li>
      <Link
        href={`/applications/${loan.id}`}
        className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-muted/50"
      >
        <InitialsAvatar name={loan.applicant_name} className="size-8 text-[10px]" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{loan.applicant_name}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {loan.stage_label} · {formatRelative(loan.updated_at)}
          </span>
        </span>
        <MoneyText value={amountKobo(loan.amount)} className="text-sm font-semibold" />
      </Link>
    </li>
  )
}

/**
 * What needs the signed-in person now: work returned to them, what's waiting at their stage, and the applications
 * that have waited longest. Roles without a stage are told nothing waits on them.
 */
export function NeedsAttentionCard({ className }: { className?: string }) {
  const work = useMyWork()
  const waiting = useMyLoans({ page: 1, page_size: 20, involvement: ["AWAITING"], status: ["ACTIVE"] })
  const alerts = work.data ? alertsFor(work.data) : []
  const hasStage = Boolean(work.data && work.data.stages.length > 0)
  // Only a role that holds a stage has applications waiting on it.
  const loans = hasStage && waiting.data ? longestWaiting(waiting.data.results) : []
  const isClear = work.data && alerts.length === 0 && loans.length === 0

  return (
    <Card className={cn("gap-4", className)}>
      <CardHeader>
        <CardTitle>Needs attention</CardTitle>
        <CardDescription>What&apos;s waiting on you right now</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {work.error && <ErrorState error={work.error} onRetry={() => work.refetch()} size="sm" />}
        {work.isPending && <Skeleton className="h-64 w-full" />}
        {isClear && (
          <EmptyState
            size="sm"
            icon={<CircleCheck aria-hidden />}
            title="You're all caught up"
            description={
              hasStage
                ? "Nothing is waiting at your stage."
                : "Your role doesn't hold a stage, so nothing waits on you."
            }
          />
        )}
        {alerts.length > 0 && (
          <div className="space-y-2">
            {alerts.map((alert) => (
              <AlertRow key={alert.id} alert={alert} />
            ))}
          </div>
        )}
        {loans.length > 0 && (
          <div>
            <div className="mb-1 text-xs font-medium text-muted-foreground">Waiting longest</div>
            <ul className="divide-y divide-border/70">
              {loans.map((loan) => (
                <WaitingRow key={loan.id} loan={loan} />
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
