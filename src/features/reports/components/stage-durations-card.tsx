"use client"

import { Skeleton } from "@/components/ui/skeleton"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import { useStageDurations } from "@/features/api/reports/stage-durations"
import type { StageDuration } from "@/features/api/types/reports/reports.types"
import { STAGE_COLOR, STAGE_INK } from "@/features/dashboard/utils/stage-colors"
import { pluralize } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { formatDays } from "../utils/days"
import { ReportCard } from "./report-card"
import { StageSwatch } from "./stage-swatch"

/** Below this share of the journey a block is too narrow for its short label ("1.5d"); the list still gives it. */
const LABEL_MIN_SHARE = 0.12

/** Stages that have sent something on, so their time is known. */
function measuredStages(rows: StageDuration[]) {
  return rows.filter((row) => row.average_days !== null)
}

/** The known stage averages added up. */
function knownDays(rows: StageDuration[]) {
  let total = 0
  for (const row of measuredStages(rows)) total += Number(row.average_days)
  return total
}

/** The headline: the whole journey through the stages. Shown once every stage has sent something on. */
function JourneyTotal({ rows }: { rows: StageDuration[] }) {
  return (
    <div>
      <div className="text-3xl leading-tight font-semibold tracking-tight">{formatDays(String(knownDays(rows)))}</div>
      <div className="text-sm text-muted-foreground">On average, from application through every stage</div>
    </div>
  )
}

/** The journey as one bar: a block per measured stage, as wide as its share of the total time. */
function JourneyBar({ rows }: { rows: StageDuration[] }) {
  const measured = measuredStages(rows)
  const total = knownDays(rows)
  if (total === 0) return null
  return (
    <div className="flex h-7 gap-0.5" role="img" aria-label={measured.map(journeyText).join(", ")}>
      {measured.map((row) => {
        const share = Number(row.average_days) / total
        return (
          <div
            key={row.stage}
            title={journeyText(row)}
            className="flex min-w-1 items-center rounded px-2 text-xs font-semibold whitespace-nowrap"
            style={{ width: `${share * 100}%`, background: STAGE_COLOR[row.stage], color: STAGE_INK[row.stage] }}
          >
            {share >= LABEL_MIN_SHARE && `${Number(row.average_days).toFixed(1)}d`}
          </div>
        )
      })}
    </div>
  )
}

/** "Branch manager or Team lead": where a stage sends its applications. */
function nextStagesText(row: StageDuration) {
  return row.next_stages.map((stage) => LOAN_STAGE_LABELS[stage]).join(" or ")
}

/** "Relationship officer: 0.6 days on average". */
function journeyText(row: StageDuration) {
  return `${LOAN_STAGE_LABELS[row.stage]}: ${formatDays(row.average_days ?? "0")} on average`
}

/** One stage: where it sends applications, its average, and the time half of them were sent on within. */
function StageTime({ row }: { row: StageDuration }) {
  const isMeasured = row.average_days !== null && row.median_days !== null
  return (
    <li className="flex items-center gap-3 py-2.5">
      <StageSwatch stage={row.stage} isEmpty={!isMeasured} />
      <div className="min-w-0 flex-1">
        <div className={cn("text-sm font-medium", !isMeasured && "text-muted-foreground")}>
          {LOAN_STAGE_LABELS[row.stage]}{" "}
          {row.next_stages.length > 0 && (
            <span className="font-normal text-muted-foreground">→ {nextStagesText(row)}</span>
          )}
        </div>
        <div className="mt-0.5 text-xs text-muted-foreground">
          {isMeasured
            ? `Half sent on within ${formatDays(row.median_days ?? "0")} · ${pluralize(row.advanced_count, "application")}`
            : "Nothing sent on from this stage yet"}
        </div>
      </div>
      <div className="text-right">
        <div className={cn("text-sm font-semibold", !isMeasured && "text-muted-foreground")}>
          {isMeasured ? formatDays(row.average_days ?? "0") : "—"}
        </div>
        {isMeasured && <div className="text-xs text-muted-foreground">on average</div>}
      </div>
    </li>
  )
}

/**
 * How long applications take at each stage before they're sent on: the whole journey as one bar split by stage,
 * then each stage's average and the time half of its applications were sent on within.
 */
export function StageDurationsCard() {
  const { data, isPending, error, refetch } = useStageDurations()
  const measured = data ? measuredStages(data).length : 0
  const hasAny = measured > 0
  // A partial total would read as the whole journey, so it waits until every stage is known.
  const isComplete = Boolean(data && measured === data.length)
  return (
    <ReportCard
      title="Time at each stage"
      description="How long applications wait at a stage before they're sent on, returns included."
      error={error}
      onRetry={() => refetch()}
    >
      {isPending && <Skeleton className="h-56 w-full" />}
      {data && !hasAny && <p className="text-sm text-muted-foreground">No application has been sent on yet.</p>}
      {data && hasAny && (
        <div className="space-y-4">
          {isComplete && (
            <>
              <JourneyTotal rows={data} />
              <JourneyBar rows={data} />
            </>
          )}
          <ul className="divide-y divide-border/70">
            {data.map((row) => (
              <StageTime key={row.stage} row={row} />
            ))}
          </ul>
        </div>
      )}
    </ReportCard>
  )
}
