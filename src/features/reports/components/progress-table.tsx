import type { ColumnDef } from "@tanstack/react-table"
import { DataTable } from "@/components/shared/data-table/data-table"
import type { TableState } from "@/components/shared/data-table/use-table-state"
import { EmptyState } from "@/components/shared/empty-state"
import { ExportButton } from "@/components/shared/export-button"
import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { MoneyText } from "@/components/shared/money-text"
import { LoanStatusBadge } from "@/features/applications/components/loans/loan-status-badge"
import { fetchLoanProgressRequest } from "@/features/api/reports/loan-progress"
import type { LoanProgress, LoanProgressPage } from "@/features/api/types/reports/reports.types"
import { amountKobo } from "@/features/dashboard/utils/totals"
import { fetchAllPages } from "@/lib/api/fetch-all-pages"
import { downloadCsv } from "@/lib/export/csv"
import { formatDate } from "@/lib/format/date"

const COLUMNS: ColumnDef<LoanProgress>[] = [
  {
    id: "applicant_name",
    header: "Borrower",
    cell: ({ row: { original: loan } }) => (
      <div className="flex min-w-48 items-center gap-3">
        <InitialsAvatar name={loan.applicant_name} className="size-9 text-[11px]" />
        <div className="min-w-0 whitespace-normal">
          <div className="text-sm leading-snug font-medium">{loan.applicant_name}</div>
          <div className="font-mono text-xs text-muted-foreground">{loan.reference}</div>
        </div>
      </div>
    ),
    meta: { skeletonWidth: "w-44" },
  },
  {
    id: "amount",
    header: "Amount",
    cell: ({ row: { original: loan } }) => (
      <MoneyText value={amountKobo(loan.amount)} className="text-sm font-semibold" />
    ),
    meta: { align: "right" },
  },
  {
    id: "stage",
    header: "Stage",
    // Every application in this report is active, so the badge always shows its stage.
    cell: ({ row: { original: loan } }) => (
      <LoanStatusBadge loan={{ ...loan, status: "ACTIVE", status_label: "Active" }} />
    ),
  },
  {
    id: "percent",
    header: "Progress",
    cell: ({ row: { original: loan } }) => (
      <div className="flex min-w-36 items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary" style={{ width: `${loan.percent}%` }} />
        </div>
        <span className="tabular w-9 text-right text-sm font-medium">{loan.percent}%</span>
      </div>
    ),
  },
  {
    id: "created_at",
    header: "Applied",
    cell: ({ row: { original: loan } }) => (
      <span className="tabular text-sm whitespace-nowrap">{formatDate(loan.created_at)}</span>
    ),
    meta: { className: "hidden md:table-cell" },
  },
]

/** Saves every active application's progress as a CSV, and says how many. */
async function exportProgress(): Promise<number> {
  const rows = await fetchAllPages((page, pageSize) => fetchLoanProgressRequest({ page, page_size: pageSize }))
  if (rows.length === 0) return 0
  downloadCsv(
    `active-applications-${formatDate(new Date(), "yyyy-MM-dd")}.csv`,
    ["Reference", "Applicant", "Stage", "Progress (%)", "Amount (NGN)", "Applied"],
    rows.map((loan) => [
      loan.reference,
      loan.applicant_name,
      loan.stage_label,
      loan.percent,
      Number(loan.amount),
      formatDate(loan.created_at, "yyyy-MM-dd"),
    ]),
  )
  return rows.length
}

/** Every active application and how far it is through the flow, newest first, a page at a time. */
export function ProgressTable({
  data,
  table,
  isPending,
  isFetching,
  error,
  onRetry,
}: {
  data: LoanProgressPage | undefined
  table: TableState<"created_at">
  isPending: boolean
  isFetching: boolean
  error: unknown
  onRetry: () => void
}) {
  return (
    <DataTable
      aria-label="Active applications"
      title="Active applications"
      meta={["Newest first"]}
      actions={<ExportButton onExport={exportProgress} noun="application" />}
      columns={COLUMNS}
      data={data?.results}
      total={data?.count}
      state={table}
      getRowId={(loan) => loan.id}
      getRowHref={(loan) => `/applications/${loan.id}`}
      isLoading={isPending}
      isFetching={isFetching}
      error={error}
      onRetry={onRetry}
      pageSizeOptions={[20, 50, 100]}
      emptyState={
        <EmptyState size="sm" title="No active applications" description="Applications in progress show here." />
      }
    />
  )
}
