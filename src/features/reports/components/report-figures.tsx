"use client"

import { Ban, Clock, Gauge, Workflow } from "lucide-react"
import { FigureStrip } from "@/components/shared/figure-strip"
import { MoneyText } from "@/components/shared/money-text"
import { useCancellationReport } from "@/features/api/reports/cancellations"
import { useStageDurations } from "@/features/api/reports/stage-durations"
import type { LoanProgressPage, StageDuration } from "@/features/api/types/reports/reports.types"
import { amountKobo } from "@/features/dashboard/utils/totals"
import { formatCount } from "@/lib/format/money"

/** The average progress as a whole percent ("47.22" → "47%"), or a dash with nothing in progress. */
function averageText(average: string | null) {
  return average === null ? "—" : `${Math.round(Number(average))}%`
}

/** The average progress as a 0–1 share for its bar; none while loading or with nothing in progress. */
function averageShare(average: string | null | undefined) {
  if (average === null || average === undefined) return undefined
  return Number(average) / 100
}

/**
 * Typical days through the whole flow: the stage averages added up. A dash until every stage has sent something on,
 * since a missing stage would understate it.
 */
function daysToOfferText(rows: StageDuration[]) {
  let total = 0
  for (const row of rows) {
    if (row.average_days === null) return "—"
    total += Number(row.average_days)
  }
  return `${total.toFixed(1)} days`
}

/** The report's headline numbers: what's in progress, how far along, how long it takes, and what was cancelled. */
export function ReportFigures({ progress }: { progress: LoanProgressPage | undefined }) {
  const { data: durations } = useStageDurations()
  const { data: cancellations } = useCancellationReport()
  const summary = progress?.summary
  const activeAmount = summary?.by_percent.reduce((sum, bucket) => sum + Number(bucket.total_amount), 0)
  return (
    <FigureStrip
      figures={[
        {
          label: "In progress",
          icon: Workflow,
          value: summary && formatCount(summary.count),
          aside: activeAmount !== undefined && <MoneyText value={amountKobo(String(activeAmount))} format="compact" />,
          hint: "Active applications",
        },
        {
          label: "Average progress",
          icon: Gauge,
          value: summary && averageText(summary.average_percent),
          share: averageShare(summary?.average_percent),
          hint: "Of the way through the flow",
        },
        {
          label: "Typical time through the flow",
          icon: Clock,
          value: durations && daysToOfferText(durations),
          hint: "Stage averages added up",
        },
        {
          label: "Cancelled",
          icon: Ban,
          tone: "neutral",
          value: cancellations && formatCount(cancellations.cancelled.count),
          aside: cancellations && (
            <MoneyText value={amountKobo(cancellations.cancelled.total_amount)} format="compact" />
          ),
          hint: "Across every reason",
        },
      ]}
    />
  )
}
