import type { ProgressBucket } from "@/features/api/types/reports/reports.types"
import { STAGE_COLOR, STAGE_INK } from "@/features/dashboard/utils/stage-colors"
import { formatPercent, pluralize } from "@/lib/format/money"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"

/** Below this share a block is too narrow for its percentage; the list under the bar still gives it. */
const LABEL_MIN_SHARE = 0.1

/**
 * One whole split into its stages: a block per stage, as wide as its share of active applications, with its share
 * printed inside where it fits. Hover or focus a block for its name, count and share.
 */
export function StageSplitBar({ buckets }: { buckets: ProgressBucket[] }) {
  const total = buckets.reduce((sum, bucket) => sum + bucket.count, 0)
  if (total === 0) return null
  const shown = buckets.filter((bucket) => bucket.count > 0)
  return (
    <div
      className="flex h-7 gap-0.5"
      role="img"
      aria-label={shown
        .map((bucket) => `${LOAN_STAGE_LABELS[bucket.stage]}: ${pluralize(bucket.count, "application")}`)
        .join(", ")}
    >
      {shown.map((bucket) => {
        const share = bucket.count / total
        const description = `${LOAN_STAGE_LABELS[bucket.stage]}: ${pluralize(bucket.count, "application")}, ${formatPercent(share, 0)} of those in progress`
        return (
          <div
            key={bucket.stage}
            title={description}
            className="flex min-w-1 items-center rounded px-2 text-xs font-semibold transition-opacity hover:opacity-85"
            style={{ width: `${share * 100}%`, background: STAGE_COLOR[bucket.stage], color: STAGE_INK[bucket.stage] }}
          >
            {share >= LABEL_MIN_SHARE && formatPercent(share, 0)}
          </div>
        )
      })}
    </div>
  )
}
