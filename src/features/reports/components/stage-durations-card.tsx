"use client"

import { BarRows, type BarRowItem } from "@/components/shared/chart/bar-rows"
import { Skeleton } from "@/components/ui/skeleton"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import { useStageDurations } from "@/features/api/reports/stage-durations"
import type { StageDuration } from "@/features/api/types/reports/reports.types"
import { formatCount } from "@/lib/format/money"
import { formatDays } from "../utils/days"
import { ReportCard } from "./report-card"

/** One row per stage something has left: average days as the bar, the median as a dot on it. */
function durationRows(rows: StageDuration[]): BarRowItem[] {
  const items: BarRowItem[] = []
  for (const row of rows) {
    if (row.average_days === null || row.median_days === null) continue
    items.push({
      id: row.stage,
      label: row.stage_label,
      detail: `to ${LOAN_STAGE_LABELS[row.next_stage].toLowerCase()} · ${formatCount(row.advanced_count)} sent on`,
      value: Number(row.average_days),
      marker: Number(row.median_days),
      color: "var(--color-chart-bar)",
      figure: formatDays(row.average_days),
      subFigure: `median ${formatDays(row.median_days)}`,
    })
  }
  return items
}

/** The chart's key: the bar is the average, the dot the median. */
function DurationKey() {
  return (
    <div className="flex items-center gap-4 text-xs text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <span className="h-2 w-4 rounded-full bg-chart-bar" aria-hidden /> Average
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full bg-foreground" aria-hidden /> Median
      </span>
    </div>
  )
}

/** How long applications wait at each stage before they're sent on. */
export function StageDurationsCard() {
  const { data, isPending, error, refetch } = useStageDurations()
  const rows = data ? durationRows(data) : []
  return (
    <ReportCard
      title="Time at each stage"
      description="Days from reaching a stage to being sent on, returns included."
      error={error}
      onRetry={() => refetch()}
    >
      {isPending && <Skeleton className="h-56 w-full" />}
      {data && rows.length === 0 && (
        <p className="text-sm text-muted-foreground">No application has been sent on yet.</p>
      )}
      {data && rows.length > 0 && (
        <div className="space-y-2">
          <DurationKey />
          <BarRows items={rows} />
        </div>
      )}
    </ReportCard>
  )
}
