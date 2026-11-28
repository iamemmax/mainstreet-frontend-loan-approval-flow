import type { ColumnDef } from "@tanstack/react-table"
import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { MoneyText } from "@/components/shared/money-text"
import { ToneBadge } from "@/components/shared/status-badge"
import type { Tone } from "@/components/shared/tone"
import { LoanStatusBadge } from "@/features/applications/components/loans/loan-status-badge"
import type { LoanInvolvement, MyLoan } from "@/features/api/types/dashboard/dashboard.types"
import { formatRelative } from "@/lib/format/date"
import { amountKobo } from "@/features/dashboard/utils/totals"

/** How each involvement reads in a row, with its colour. */
export const INVOLVEMENT: Record<LoanInvolvement, { label: string; tone: Tone }> = {
  AWAITING: { label: "Waiting for you", tone: "warning" },
  BOOKED: { label: "Booked by you", tone: "accent" },
  ACTED: { label: "Worked on", tone: "neutral" },
}

/** The signed-in person's applications: who, how much, where it is, their part in it, and when it last changed. */
export const MY_LOAN_COLUMNS: ColumnDef<MyLoan>[] = [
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
    header: "Loan",
    cell: ({ row: { original: loan } }) => (
      <div>
        <MoneyText value={amountKobo(loan.amount)} className="text-sm font-semibold" />
        <div className="text-xs whitespace-nowrap text-muted-foreground">
          {loan.loan_product.name} · {loan.tenor_months} months
        </div>
      </div>
    ),
    meta: { align: "right", skeletonWidth: "w-28" },
  },
  {
    id: "stage",
    header: "Stage",
    cell: ({ row }) => <LoanStatusBadge loan={row.original} />,
  },
  {
    id: "involvement",
    header: "Your part",
    cell: ({ row: { original: loan } }) => (
      <div className="flex flex-wrap gap-1.5">
        {loan.involvement.map((involvement) => (
          <ToneBadge key={involvement} tone={INVOLVEMENT[involvement].tone}>
            {INVOLVEMENT[involvement].label}
          </ToneBadge>
        ))}
      </div>
    ),
    meta: { className: "hidden md:table-cell" },
  },
  {
    id: "updated_at",
    header: "Last change",
    cell: ({ row: { original: loan } }) => (
      <time dateTime={loan.updated_at} className="text-sm whitespace-nowrap text-muted-foreground">
        {formatRelative(loan.updated_at)}
      </time>
    ),
    meta: { className: "hidden lg:table-cell" },
  },
]
