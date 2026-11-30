import { MoneyText } from "@/components/shared/money-text"
import { Skeleton } from "@/components/ui/skeleton"
import type { LoanProgressPage, ProgressBucket } from "@/features/api/types/reports/reports.types"
import { isChartedStage } from "@/features/dashboard/utils/stage-colors"
import { amountKobo } from "@/features/dashboard/utils/totals"
import { formatCount, pluralize } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { ReportCard } from "./report-card"
import { StageSplitBar } from "./stage-split-bar"
import { StageSwatch } from "./stage-swatch"

/** Name, count and value columns, shared by the header and every row so they line up. */
const COLUMNS = "grid grid-cols-[minmax(0,1fr)_3rem_7.5rem] items-center gap-x-3"

/** The applications in progress and what they add up to, above the bar. */
function ActiveTotal({ buckets }: { buckets: ProgressBucket[] }) {
  let count = 0
  let amount = 0
  for (const bucket of buckets) {
    count += bucket.count
    amount += amountKobo(bucket.total_amount)
  }
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-sm font-medium">{pluralize(count, "application")} in progress</span>
      <MoneyText value={amount} className="text-sm text-muted-foreground" />
    </div>
  )
}

/** One stage: its colour, name and how far through the flow it is, then its count and value. Empty stages stay quiet. */
function StageRow({ bucket }: { bucket: ProgressBucket }) {
  const isEmpty = bucket.count === 0
  return (
    <li className={cn(COLUMNS, "py-2.5")}>
      <span className="flex min-w-0 items-center gap-3">
        <StageSwatch stage={bucket.stage} isEmpty={isEmpty} />
        <span className="min-w-0">
          <span className={cn("block truncate text-sm font-medium", isEmpty && "text-muted-foreground")}>
            {bucket.stage_label}
          </span>
          <span className="block text-xs text-muted-foreground">{bucket.percent}% through</span>
        </span>
      </span>
      <span className={cn("tabular text-right text-sm font-semibold", isEmpty && "font-normal text-muted-foreground")}>
        {formatCount(bucket.count)}
      </span>
      <span className="tabular text-right text-sm text-muted-foreground">
        {isEmpty ? "—" : <MoneyText value={amountKobo(bucket.total_amount)} />}
      </span>
    </li>
  )
}

/** How active applications split across the stages: one bar of shares, then each stage's count and value. */
export function ProgressCard({
  data,
  error,
  onRetry,
}: {
  data: LoanProgressPage | undefined
  error: unknown
  onRetry: () => void
}) {
  const summary = data?.summary
  const buckets = summary?.by_percent.filter(isChartedStage) ?? []
  return (
    <ReportCard
      title="Where applications are"
      description="Active applications by stage, in flow order."
      error={error}
      onRetry={onRetry}
    >
      {!summary && <Skeleton className="h-56 w-full" />}
      {summary && summary.count === 0 && <p className="text-sm text-muted-foreground">No active applications.</p>}
      {summary && summary.count > 0 && (
        <div className="space-y-4">
          <div className="space-y-2.5">
            <ActiveTotal buckets={buckets} />
            <StageSplitBar buckets={buckets} />
          </div>
          <div>
            <div className={cn(COLUMNS, "border-b pb-2 text-xs text-muted-foreground")}>
              <span>Stage</span>
              <span className="text-right">Count</span>
              <span className="text-right">Value</span>
            </div>
            <ul className="divide-y divide-border/70">
              {buckets.map((bucket) => (
                <StageRow key={bucket.stage} bucket={bucket} />
              ))}
            </ul>
          </div>
        </div>
      )}
    </ReportCard>
  )
}
