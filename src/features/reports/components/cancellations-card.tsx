"use client"

import { BarRows, type BarRowItem } from "@/components/shared/chart/bar-rows"
import { MoneyText } from "@/components/shared/money-text"
import { Skeleton } from "@/components/ui/skeleton"
import { useCancellationReport } from "@/features/api/reports/cancellations"
import type { CancellationReport } from "@/features/api/types/reports/reports.types"
import { amountKobo } from "@/features/dashboard/utils/totals"
import { formatCount } from "@/lib/format/money"
import { ReportCard } from "./report-card"

const BAR_COLOR = "var(--color-chart-bar)"

/** One row per reason, largest first, with what it means; then those cancelled before reasons were kept. */
function reasonRows(report: CancellationReport): BarRowItem[] {
  const rows: BarRowItem[] = report.by_category
    .filter((category) => category.count > 0)
    .sort((a, b) => b.count - a.count)
    .map((category) => ({
      id: category.category,
      label: category.label,
      detail: category.explanation,
      value: category.count,
      color: BAR_COLOR,
      figure: formatCount(category.count),
      subFigure: <MoneyText value={amountKobo(category.total_amount)} />,
    }))
  if (report.uncategorised.count > 0) {
    rows.push({
      id: "uncategorised",
      label: "No reason recorded",
      detail: "Cancelled before reasons were kept.",
      value: report.uncategorised.count,
      color: BAR_COLOR,
      figure: formatCount(report.uncategorised.count),
      subFigure: <MoneyText value={amountKobo(report.uncategorised.total_amount)} />,
    })
  }
  return rows
}

/** Why applications were cancelled, by the reason given. */
export function CancellationsCard({ className }: { className?: string }) {
  const { data, isPending, error, refetch } = useCancellationReport()
  const rows = data ? reasonRows(data) : []
  return (
    <ReportCard
      title="Why applications were cancelled"
      description="By the reason given when they were cancelled."
      error={error}
      onRetry={() => refetch()}
      className={className}
    >
      {isPending && <Skeleton className="h-56 w-full" />}
      {data && rows.length === 0 && <p className="text-sm text-muted-foreground">No application has been cancelled.</p>}
      {data && rows.length > 0 && <BarRows items={rows} />}
    </ReportCard>
  )
}
