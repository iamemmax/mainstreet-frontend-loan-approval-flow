import { MoneyText } from "@/components/shared/money-text"
import { Skeleton } from "@/components/ui/skeleton"
import {
  LOAN_PRODUCT_CATEGORIES,
  LOAN_PRODUCT_CATEGORY_LABELS,
} from "@/features/api/schemas/loan-products/loan-products.schema"
import type { LoanProductCategory } from "@/features/api/types/loan-products/loan-products.types"
import type { LoanProgressPage, ProgressBucket } from "@/features/api/types/reports/reports.types"
import { amountKobo } from "@/features/dashboard/utils/totals"
import { formatCount, pluralize } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { ReportCard } from "./report-card"
import { StageSplitBar } from "./stage-split-bar"
import { StageSwatch } from "./stage-swatch"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"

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
            {LOAN_STAGE_LABELS[bucket.stage]}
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

/** One flow's buckets, in its own stage order. */
function bucketsOf(buckets: ProgressBucket[], category: LoanProductCategory) {
  return buckets.filter((bucket) => bucket.category === category)
}

/** One flow, retail or SME: how many are in it, the bar of shares, then each of its stages. */
function FlowProgress({ title, buckets }: { title: string; buckets: ProgressBucket[] }) {
  return (
    <section aria-label={title} className="space-y-3">
      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</h3>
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
    </section>
  )
}

/**
 * How active applications split across the stages, for each flow on its own since retail and SME go through
 * different desks: a bar of shares, then each stage's count and value.
 */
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
  const buckets = summary?.by_percent ?? []
  return (
    <ReportCard
      title="Where applications are"
      description="Active applications by stage, in flow order, retail and SME apart."
      error={error}
      onRetry={onRetry}
    >
      {!summary && <Skeleton className="h-56 w-full" />}
      {summary && summary.count === 0 && <p className="text-sm text-muted-foreground">No active applications.</p>}
      {summary && summary.count > 0 && (
        <div className="space-y-6">
          {LOAN_PRODUCT_CATEGORIES.map((category) => (
            <FlowProgress
              key={category}
              title={LOAN_PRODUCT_CATEGORY_LABELS[category]}
              buckets={bucketsOf(buckets, category)}
            />
          ))}
        </div>
      )}
    </ReportCard>
  )
}
