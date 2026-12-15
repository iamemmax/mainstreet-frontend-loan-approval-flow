"use client"

import { Inbox, RotateCcw, Send } from "lucide-react"
import { ErrorState } from "@/components/shared/empty-state"
import { FigureStrip, type StripFigure } from "@/components/shared/figure-strip"
import { MoneyText } from "@/components/shared/money-text"
import { Card } from "@/components/ui/card"
import { useMyWork } from "@/features/api/dashboard/my-work"
import type { LoanTotals, MyWork } from "@/features/api/types/dashboard/dashboard.types"
import { amountKobo, openApplications } from "@/features/dashboard/utils/totals"
import { formatCount } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"

/** A count's amount, compact, for beside the figure. */
function amountAside(totals: LoanTotals | undefined) {
  return totals ? <MoneyText value={amountKobo(totals.total_amount)} format="compact" /> : undefined
}

/** "Assessment", or "Verification and assessment" for a role with two stages. */
function stageNames(work: MyWork) {
  return work.stages.map((stage) => LOAN_STAGE_LABELS[stage.stage]).join(" and ")
}

/** Waiting, returned and sent on, as the strip shows them. Returned turns amber when anything is there. */
function workFigures(work: MyWork | undefined): StripFigure[] {
  const myStage = work?.stages[0]?.stage
  return [
    {
      label: "Waiting for you",
      icon: Inbox,
      value: work && formatCount(work.awaiting.count),
      aside: amountAside(work?.awaiting),
      hint: "At your stage now",
      href: myStage ? "/applications" : undefined,
      onNavigate: () => openApplications({ stage: myStage, status: "ACTIVE" }),
    },
    {
      label: "Returned to you",
      icon: RotateCcw,
      value: work && formatCount(work.returned.count),
      aside: amountAside(work?.returned),
      hint: "Sent back for another look",
      tone: work && work.returned.count > 0 ? "warning" : "neutral",
    },
    {
      label: "Sent on by you",
      icon: Send,
      value: work && formatCount(work.advanced.count),
      aside: amountAside(work?.advanced),
      hint: "Moved to the next stage",
    },
  ]
}

/**
 * The signed-in person's work at their stage: waiting, returned and sent on, each with its amount. Shows nothing
 * for roles outside the approval chain, which have no stage.
 */
export function MyWorkFigures({ className }: { className?: string }) {
  const { data: work, error, refetch } = useMyWork()

  if (error) {
    return (
      <Card className={className}>
        <ErrorState error={error} onRetry={() => refetch()} title="Couldn't load your work" size="sm" />
      </Card>
    )
  }
  if (work && work.stages.length === 0) return null

  return (
    <FigureStrip
      className={cn(className)}
      title={<>Your work{work && <span className="font-normal text-muted-foreground"> · {stageNames(work)}</span>}</>}
      figures={workFigures(work)}
    />
  )
}
