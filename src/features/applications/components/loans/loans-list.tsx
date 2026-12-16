"use client"

import { CircleDot, FilePlus, Package, Workflow } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { DataTable } from "@/components/shared/data-table/data-table"
import { useTableState } from "@/components/shared/data-table/use-table-state"
import { EmptyState } from "@/components/shared/empty-state"
import { ExportButton } from "@/components/shared/export-button"
import { FilterBar, useFilterState, type FilterDef } from "@/components/shared/filter-bar"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { useLoanProducts } from "@/features/api/loan-products/list-loan-products"
import { fetchLoansRequest, useLoans } from "@/features/api/loans/list-loans"
import {
  LOAN_STAGE_LABELS,
  LOAN_STAGES,
  SHOWN_LOAN_STAGES,
  LOAN_STATUS_LABELS,
  LOAN_STATUSES,
} from "@/features/api/schemas/loans/loans.schema"
import type { LoanStage, LoanStatus } from "@/features/api/types/loans/loans.types"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { fetchAllPages } from "@/lib/api/fetch-all-pages"
import { formatCount } from "@/lib/format/money"
import { takeIntent } from "@/lib/navigation/intent"
import { loanAccess, stageOfRole } from "../../utils/loan-access"
import { downloadLoansCsv } from "../../utils/loan-export"
import { loanColumns } from "./loan-columns"
import { LoanQuickViews } from "./loan-quick-views"
import { LoanSheet } from "./loan-sheet"

const SEARCH_FILTER: FilterDef = { type: "search", key: "search", placeholder: "Search reference or applicant" }

const STAGE_FILTER: FilterDef = {
  type: "faceted",
  key: "stage",
  label: "Stage",
  icon: Workflow,
  options: SHOWN_LOAN_STAGES.map((stage) => ({ value: stage, label: LOAN_STAGE_LABELS[stage] })),
}

const STATUS_FILTER: FilterDef = {
  type: "faceted",
  key: "status",
  label: "Status",
  icon: CircleDot,
  options: LOAN_STATUSES.map((status) => ({ value: status, label: LOAN_STATUS_LABELS[status] })),
}

/** The filters as the state knows them. The product options are filled in once the products load. */
const FILTERS: readonly FilterDef[] = [
  SEARCH_FILTER,
  STAGE_FILTER,
  STATUS_FILTER,
  { type: "faceted", key: "product", label: "Product", icon: Package, options: [] },
]

function isLoanStatus(value: string): value is LoanStatus {
  return (LOAN_STATUSES as readonly string[]).includes(value)
}

function isLoanStage(value: string): value is LoanStage {
  return (LOAN_STAGES as readonly string[]).includes(value)
}

/**
 * Loan applications from the API at every stage, newest first, with search and filters. Relationship officers see
 * the ones they booked; every other role sees all of them, and acts only on those at its own stage.
 */
export function LoansList() {
  const router = useRouter()
  const {
    authState: { user },
  } = useAuth()
  const isOfficer = user?.role === "RELATIONSHIP_OFFICER"
  const myStage = user ? stageOfRole(user.role) : null
  // Clicking a row opens a quick-look sheet; the full page is one click further.
  const [previewId, setPreviewId] = useState<string | null>(null)
  const columns = useMemo(
    () =>
      loanColumns({
        onReview: (loan) => setPreviewId(loan.id),
        onOpen: (loan) => router.push(`/applications/${loan.id}`),
        canEdit: (loan) => loanAccess(loan, user).canEdit,
        onEdit: (loan) => router.push(`/applications/${loan.id}/edit`),
      }),
    [router, user],
  )
  // A dashboard link may hand over starting filters, e.g. one stage's active applications.
  const [intent] = useState(() => takeIntent("applications"))
  const table = useTableState<"created_at">({ sort: "created_at", pageSize: 20 })
  const filters = useFilterState(FILTERS, { initial: intent?.filters, onChange: () => table.setPage(1) })
  const { data: products } = useLoanProducts({ page_size: 100 })
  const productOptions = products?.results.map((product) => ({ value: product.id, label: product.name })) ?? []
  const filterDefs: FilterDef[] = [
    SEARCH_FILTER,
    STAGE_FILTER,
    STATUS_FILTER,
    { type: "faceted", key: "product", label: "Product", icon: Package, options: productOptions },
  ]
  const listFilters = {
    search: filters.str("search"),
    stage: filters.list("stage")?.filter(isLoanStage),
    status: filters.list("status")?.filter(isLoanStatus),
    loan_product: filters.list("product"),
  }
  const { data, isPending, isFetching, error, refetch } = useLoans({
    ...listFilters,
    page: table.page,
    page_size: table.pageSize,
  })
  // The export takes every application the filters match, not just the page on show.
  const exportLoans = async () => {
    const loans = await fetchAllPages((page, pageSize) =>
      fetchLoansRequest({ ...listFilters, page, page_size: pageSize }),
    )
    if (loans.length > 0) downloadLoansCsv("applications", loans)
    return loans.length
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Applications"
        description={listDescription(data?.count, isOfficer)}
        actions={
          <>
            <ExportButton onExport={exportLoans} noun="application" />
            {/* Only relationship officers book applications. */}
            {isOfficer && (
              <Button asChild>
                <Link href="/applications/new">
                  <FilePlus aria-hidden /> New application
                </Link>
              </Button>
            )}
          </>
        }
      />
      <DataTable
        toolbar={
          <FilterBar
            inline
            defs={filterDefs}
            state={filters}
            leading={<LoanQuickViews state={filters} myStage={myStage} />}
          />
        }
        aria-label="Applications"
        columns={columns}
        data={data?.results}
        total={data?.count}
        state={table}
        getRowId={(loan) => loan.id}
        onRowClick={(loan) => setPreviewId(loan.id)}
        activeRowId={previewId}
        isLoading={isPending}
        isFetching={isFetching}
        error={error}
        onRetry={() => refetch()}
        pageSizeOptions={[20, 50, 100]}
        emptyState={
          <EmptyState
            size="sm"
            title={filters.activeCount ? "No applications match these filters" : "No applications yet"}
            description={
              filters.activeCount ? "Try a different reference, name, stage, status or product." : emptyLine(isOfficer)
            }
          />
        }
      />
      <LoanSheet id={previewId} onClose={() => setPreviewId(null)} />
    </div>
  )
}

/** "12 applications you've booked." for officers; "48 applications at every stage." for everyone else. */
function listDescription(count: number | undefined, isOfficer: boolean) {
  const applications = count === undefined ? "Applications" : `${formatCount(count)} applications`
  return isOfficer ? `${applications} you've booked.` : `${applications} at every stage.`
}

/** What the empty list says before anything is booked. */
function emptyLine(isOfficer: boolean) {
  return isOfficer
    ? "Applications you book appear here."
    : "Applications appear here once relationship officers book them."
}
