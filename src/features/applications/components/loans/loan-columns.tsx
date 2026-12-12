"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { Copy, ExternalLink, Eye, MoreVertical, Pencil } from "lucide-react"
import { toast } from "sonner"
import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { MoneyText } from "@/components/shared/money-text"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { LoanListItem } from "@/features/api/types/loans/loans.types"
import { formatDate, formatRelative } from "@/lib/format/date"
import { nairaToKobo } from "@/lib/format/money"
import { nameOf, titleCase } from "../loan-detail/format"
import { LoanStatusBadge } from "./loan-status-badge"
import { ProductPill } from "./product-pill"
import { flatRepayment } from "./repayment"

/** Copies the reference and says so. */
function copyReference(reference: string) {
  void navigator.clipboard?.writeText(reference)
  toast.success(`Copied ${reference}`)
}

/** The relationship officer holding the application: who booked it, or who it was reassigned to. */
function officerName(loan: LoanListItem) {
  return titleCase(nameOf(loan.relationship_officer))
}

interface LoanColumnActions {
  /** Opens the quick-look sheet. */
  onReview: (loan: LoanListItem) => void
  /** Goes to the full application page. */
  onOpen: (loan: LoanListItem) => void
  /** True when the application is at the user's stage, so they may edit it. */
  canEdit: (loan: LoanListItem) => boolean
  /** Goes to the edit page. */
  onEdit: (loan: LoanListItem) => void
}

/** The applications table, laid out like the main applications list. */
export function loanColumns({ onReview, onOpen, canEdit, onEdit }: LoanColumnActions): ColumnDef<LoanListItem>[] {
  return [
    {
      id: "applicant_name",
      header: "Borrower",
      cell: ({ row: { original: loan } }) => (
        <div className="flex min-w-52 items-center gap-3">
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
          <MoneyText value={nairaToKobo(Number(loan.amount))} className="text-sm font-semibold" />
          <div className="mt-0.5 flex items-center justify-end gap-2 text-[11px] whitespace-nowrap text-muted-foreground">
            <ProductPill name={loan.loan_product.name} code={loan.loan_product.code} />
            <span className="tabular">{loan.tenor_months} MO</span>
          </div>
        </div>
      ),
      meta: { align: "right", skeletonWidth: "w-28" },
    },
    {
      id: "repayment",
      header: "Repayment",
      cell: ({ row: { original: loan } }) => (
        <div>
          <MoneyText
            value={flatRepayment(loan.amount, loan.tenor_months, loan.interest_rate).monthly}
            className="text-sm"
          />
          <div className="text-xs text-muted-foreground">a month</div>
        </div>
      ),
      // Repayment joins in on wide screens; the sheet always shows it.
      meta: { align: "right", className: "hidden min-[1500px]:table-cell" },
    },
    {
      id: "relationship_officer",
      header: "R.O.",
      cell: ({ row: { original: loan } }) => (
        <span className="text-sm whitespace-nowrap" title="Relationship officer">
          {officerName(loan)}
        </span>
      ),
      meta: { className: "hidden md:table-cell", skeletonWidth: "w-24" },
    },
    {
      id: "status",
      header: "Stage",
      cell: ({ row }) => <LoanStatusBadge loan={row.original} />,
    },
    {
      id: "created_at",
      header: "Applied",
      cell: ({ row: { original: loan } }) => (
        <div>
          <div className="tabular text-sm">{formatDate(loan.created_at, "MMM d, yyyy")}</div>
          <time dateTime={loan.created_at} className="text-xs text-muted-foreground">
            {formatRelative(loan.created_at)}
          </time>
        </div>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row: { original: loan } }) => (
        // Clicks here act on the buttons, not the row.
        <div
          className="flex items-center justify-end gap-1.5"
          onClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
        >
          <Button
            variant="ghost"
            size="sm"
            className="h-8 rounded-lg bg-primary/[0.07] px-3 text-primary hover:bg-primary/[0.12] hover:text-primary"
            onClick={() => onReview(loan)}
          >
            <Eye aria-hidden /> Review
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
                aria-label={`More actions for ${loan.applicant_name}`}
              >
                <MoreVertical aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onSelect={() => onReview(loan)}>
                <Eye aria-hidden /> Review
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onOpen(loan)}>
                <ExternalLink aria-hidden /> Open full details
              </DropdownMenuItem>
              {canEdit(loan) && (
                <DropdownMenuItem onSelect={() => onEdit(loan)}>
                  <Pencil aria-hidden /> Edit application
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => copyReference(loan.reference)}>
                <Copy aria-hidden /> Copy reference
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
      meta: { align: "right" },
    },
  ]
}
