"use client"

import { CalendarDays, Copy, Package } from "lucide-react"
import type { ReactNode } from "react"
import { toast } from "sonner"
import { MoneyText } from "@/components/shared/money-text"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatDate } from "@/lib/format/date"
import { nairaToKobo } from "@/lib/format/money"
import { Avatar } from "../detail/ui"
import { LoanStatusBadge } from "../loans/loan-status-badge"
import { nameOf, titleCase } from "./format"

/** One figure in the strip under the name. */
function Figure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 bg-card px-5 py-3 sm:px-6">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 truncate text-[15px] font-semibold tabular-nums">{children}</dd>
    </div>
  )
}

/**
 * Who applied and where it stands, with the reference, product and date, then the request's key figures. `footer`
 * runs along the card's bottom edge, e.g. the note that came with the application to this stage.
 */
export function LoanSummary({ loan, actions, footer }: { loan: LoanDetail; actions: ReactNode; footer?: ReactNode }) {
  const name = titleCase(nameOf(loan.loan_applicant))
  const copy = () => {
    void navigator.clipboard?.writeText(loan.reference)
    toast.success(`Copied ${loan.reference}`)
  }

  return (
    <section
      aria-label="Application summary"
      className="@container overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_1px_2px_0_rgb(16_24_40/0.04)]"
    >
      <header className="flex items-start gap-4 px-5 py-4 sm:px-6">
        <Avatar name={name} className="hidden size-12 rounded-xl text-base @md:flex" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{name}</h1>
            <LoanStatusBadge loan={loan} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
            <button
              type="button"
              onClick={copy}
              title="Copy reference"
              className="group inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 font-mono text-xs text-foreground/80 transition-colors hover:bg-muted/70 hover:text-foreground"
            >
              {loan.reference}
              <Copy className="size-3 opacity-50 group-hover:opacity-100" aria-hidden />
            </button>
            <span className="inline-flex items-center gap-1.5">
              <Package className="size-3.5" aria-hidden />
              {loan.loan_product.name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" aria-hidden />
              Applied {formatDate(loan.created_at, "d MMM yyyy")}
            </span>
          </div>
          {actions}
        </div>
      </header>

      {/* The 1px gaps over a border-coloured backing draw the dividers, in two columns or four. */}
      <dl className="grid grid-cols-2 gap-px border-t border-border/80 bg-border/60 @2xl:grid-cols-4">
        <Figure label="Amount">
          <MoneyText value={nairaToKobo(Number(loan.amount))} />
        </Figure>
        <Figure label="Tenor">{loan.tenor_months} months</Figure>
        <Figure label="Monthly rate">{Number(loan.interest_rate).toFixed(2)}% flat</Figure>
        <Figure label="Branch">
          {loan.branch.name}
          {loan.region && <span className="font-normal text-muted-foreground"> · {loan.region.name}</span>}
        </Figure>
      </dl>
      {footer}
    </section>
  )
}
