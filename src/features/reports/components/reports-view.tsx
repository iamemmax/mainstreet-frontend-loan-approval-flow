"use client"

import { useTableState } from "@/components/shared/data-table/use-table-state"
import { PageHeader } from "@/components/shared/page-header"
import { useLoanProgress } from "@/features/api/reports/loan-progress"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { CancellationsCard } from "./cancellations-card"
import { ProgressCard } from "./progress-card"
import { ProgressTable } from "./progress-table"
import { ReportFigures } from "./report-figures"
import { StageDurationsCard } from "./stage-durations-card"

/**
 * Reports on the applications the signed-in person may view (a relationship officer's own, everyone else's all):
 * headline figures, where applications are, how long each stage takes, why some were cancelled, and the active
 * applications themselves.
 */
export function ReportsView() {
  const {
    authState: { user },
  } = useAuth()
  const isOfficer = user?.role === "RELATIONSHIP_OFFICER"
  const table = useTableState<"created_at">({ sort: "created_at", pageSize: 20 })
  // One request gives the progress summary and the page of applications under it.
  const progress = useLoanProgress({ page: table.page, page_size: table.pageSize })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description={
          isOfficer
            ? "How the applications you've booked are moving, and why some were cancelled."
            : "How applications move through the flow, where they slow down, and why some were cancelled."
        }
      />
      <ReportFigures progress={progress.data} />
      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        <ProgressCard data={progress.data} error={progress.error} onRetry={() => progress.refetch()} />
        <StageDurationsCard />
        <CancellationsCard className="lg:col-span-2 2xl:col-span-1" />
      </div>
      <ProgressTable
        data={progress.data}
        table={table}
        isPending={progress.isPending}
        isFetching={progress.isFetching}
        error={progress.error}
        onRetry={() => progress.refetch()}
      />
    </div>
  )
}
