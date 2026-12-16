"use client"

import { CircleDot, Workflow } from "lucide-react"
import { useState } from "react"
import { DataTable } from "@/components/shared/data-table/data-table"
import { useTableState } from "@/components/shared/data-table/use-table-state"
import { EmptyState } from "@/components/shared/empty-state"
import { ExportButton } from "@/components/shared/export-button"
import { FilterBar, useFilterState, type FilterDef } from "@/components/shared/filter-bar"
import { SegmentedControl } from "@/components/shared/segmented-control"
import { fetchMyLoansRequest, useMyLoans } from "@/features/api/dashboard/my-loans"
import {
  LOAN_STAGE_LABELS,
  LOAN_STAGES,
  SHOWN_LOAN_STAGES,
  LOAN_STATUS_LABELS,
  LOAN_STATUSES,
} from "@/features/api/schemas/loans/loans.schema"
import type { LoanStage, LoanStatus } from "@/features/api/types/loans/loans.types"
import { downloadLoansCsv } from "@/features/applications/utils/loan-export"
import { fetchAllPages } from "@/lib/api/fetch-all-pages"
import { pluralize } from "@/lib/format/money"
import { EMPTY_LINE, involvementFilter, involvementViews, type InvolvementView } from "./involvement-views"
import { MY_LOAN_COLUMNS } from "./my-loans-columns"

const FILTERS: readonly FilterDef[] = [
  { type: "search", key: "search", placeholder: "Search reference or applicant" },
  {
    type: "faceted",
    key: "stage",
    label: "Stage",
    icon: Workflow,
    options: SHOWN_LOAN_STAGES.map((stage) => ({ value: stage, label: LOAN_STAGE_LABELS[stage] })),
  },
  {
    type: "faceted",
    key: "status",
    label: "Status",
    icon: CircleDot,
    options: LOAN_STATUSES.map((status) => ({ value: status, label: LOAN_STATUS_LABELS[status] })),
  },
]

function isLoanStage(value: string): value is LoanStage {
  return (LOAN_STAGES as readonly string[]).includes(value)
}

function isLoanStatus(value: string): value is LoanStatus {
  return (LOAN_STATUSES as readonly string[]).includes(value)
}

/**
 * Every application the signed-in person is involved in, newest first, with search and filters. Opens on what's
 * waiting for them when they work a stage, otherwise on everything.
 */
export function MyLoansList({ hasStage, isOfficer }: { hasStage: boolean; isOfficer: boolean }) {
  const [view, setView] = useState<InvolvementView>(hasStage ? "AWAITING" : "all")
  const table = useTableState<"created_at">({ sort: "created_at", pageSize: 20 })
  const filters = useFilterState(FILTERS, { onChange: () => table.setPage(1) })
  const listFilters = {
    involvement: involvementFilter(view),
    search: filters.str("search"),
    stage: filters.list("stage")?.filter(isLoanStage),
    status: filters.list("status")?.filter(isLoanStatus),
  }
  const { data, isPending, isFetching, error, refetch } = useMyLoans({
    ...listFilters,
    page: table.page,
    page_size: table.pageSize,
  })
  // The export takes every application the view and filters match, not just the page on show.
  const exportLoans = async () => {
    const loans = await fetchAllPages((page, pageSize) =>
      fetchMyLoansRequest({ ...listFilters, page, page_size: pageSize }),
    )
    if (loans.length > 0) downloadLoansCsv("my-applications", loans)
    return loans.length
  }

  return (
    <DataTable
      aria-label="Your applications"
      title="Your applications"
      meta={data ? [pluralize(data.count, "application")] : undefined}
      actions={<ExportButton onExport={exportLoans} noun="application" />}
      toolbar={
        <FilterBar
          inline
          defs={FILTERS}
          state={filters}
          leading={
            <SegmentedControl
              aria-label="Your part"
              variant="primary"
              className="[scrollbar-width:none]"
              options={involvementViews({ hasStage, isOfficer })}
              value={view}
              onChange={(next) => {
                setView(next)
                table.setPage(1)
              }}
            />
          }
        />
      }
      columns={MY_LOAN_COLUMNS}
      data={data?.results}
      total={data?.count}
      state={table}
      getRowId={(loan) => loan.id}
      getRowHref={(loan) => `/applications/${loan.id}`}
      isLoading={isPending}
      isFetching={isFetching}
      error={error}
      onRetry={() => refetch()}
      pageSizeOptions={[20, 50, 100]}
      emptyState={
        <EmptyState
          size="sm"
          title={filters.activeCount ? "No applications match these filters" : "No applications here"}
          description={filters.activeCount ? "Try a different reference, name, stage or status." : EMPTY_LINE[view]}
        />
      }
    />
  )
}
