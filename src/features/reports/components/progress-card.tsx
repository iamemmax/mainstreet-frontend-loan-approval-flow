import { MoneyText } from "@/components/shared/money-text"
import { Skeleton } from "@/components/ui/skeleton"
import type { LoanProgressPage, ProgressBucket } from "@/features/api/types/reports/reports.types"
import { isChartedStage, STAGE_COLOR } from "@/features/dashboard/utils/stage-colors"
import { amountKobo } from "@/features/dashboard/utils/totals"
import { formatCount } from "@/lib/format/money"
import { ReportCard } from "./report-card"
import { StageSplitBar } from "./stage-split-bar"

/** The split's legend, which is also its table: each stage's key, how far along it is, count and amount. */
function StageLegend({ buckets }: { buckets: ProgressBucket[] }) {
  return (
    <ul className="divide-y divide-border/70">
      {buckets.map((bucket) => (
        <li key={bucket.stage} className="flex items-center gap-2.5 py-2.5 text-sm sm:gap-3">
          <span
            className="size-2.5 shrink-0 rounded-sm"
            style={{ background: STAGE_COLOR[bucket.stage] }}
            aria-hidden
          />
          <span className="min-w-0 flex-1 truncate font-medium">{bucket.stage_label}</span>
          <span className="w-10 shrink-0 text-right text-xs text-muted-foreground">{bucket.percent}%</span>
          <span className="tabular w-7 shrink-0 text-right font-semibold">{formatCount(bucket.count)}</span>
          <MoneyText
            value={amountKobo(bucket.total_amount)}
            className="shrink-0 text-right text-xs text-muted-foreground"
          />
        </li>
      ))}
    </ul>
  )
}

/** How active applications split across the stages, with how far each stage is towards offer. */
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
      description="Active applications by stage, and how far each stage is towards offer."
      error={error}
      onRetry={onRetry}
    >
      {!summary && <Skeleton className="h-56 w-full" />}
      {summary && summary.count === 0 && <p className="text-sm text-muted-foreground">No active applications.</p>}
      {summary && summary.count > 0 && (
        <div className="space-y-4">
          <StageSplitBar buckets={buckets} />
          <StageLegend buckets={buckets} />
        </div>
      )}
    </ReportCard>
  )
}
