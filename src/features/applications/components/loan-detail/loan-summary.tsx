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
import { flatRepayment } from "../loans/repayment"
import { BorrowerSummaryButton } from "./borrower-summary-button"
import { nameOf, titleCase } from "./format"
import { StageTrack } from "./stage-track"

/** The name the API gives a branch that isn't in a region yet; not worth showing. */
const NO_REGION = "unassigned"

/** The branch's region, or nothing when it hasn't been put in one. */
function regionName(loan: LoanDetail): string | undefined {
  const name = loan.region?.name
  if (!name || name.toLowerCase() === NO_REGION) return undefined
  return name
}

/** One figure in the row under the name. Columns after the first get a hairline on their left on wide cards. */
function Figure({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="min-w-0 @2xl:border-l @2xl:border-border/70 @2xl:px-5 @2xl:first:border-l-0 @2xl:first:pl-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 truncate text-lg font-semibold tracking-tight tabular-nums">{children}</dd>
      {hint && <dd className="truncate text-xs text-muted-foreground">{hint}</dd>}
    </div>
  )
}

/**
 * Who applied and where it stands, with the reference, product and date, then the request's key figures. `footer`
 * runs along the card's bottom edge, e.g. the note that came with the application to this stage.
 */
export function LoanSummary({ loan, actions, footer }: { loan: LoanDetail; actions: ReactNode; footer?: ReactNode }) {
  const name = titleCase(nameOf(loan.loan_applicant))
  const repayment = flatRepayment(loan.amount, loan.tenor_months, loan.interest_rate)
  const copy = () => {
    void navigator.clipboard?.writeText(loan.reference)
    toast.success(`Copied ${loan.reference}`)
  }

  return (
    <section
      aria-label="Application summary"
      className="@container overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_1px_2px_0_rgb(16_24_40/0.04)]"
    >
      {/* On a narrow card the download button drops under the name, so the name and actions keep the full width. */}
      <header className="flex flex-col gap-4 px-5 pt-5 sm:px-6 @2xl:flex-row @2xl:items-start">
        <Avatar name={name} className="hidden size-12 shrink-0 rounded-xl text-base @2xl:flex" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="text-xl font-bold tracking-tight break-words sm:text-2xl">{name}</h1>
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
        <div className="shrink-0 @max-2xl:-order-1 @max-2xl:self-end">
          <BorrowerSummaryButton loan={loan} />
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 px-5 pt-5 pb-5 sm:px-6 @2xl:grid-cols-4 @2xl:gap-x-0">
        <Figure label="Amount requested">
          <MoneyText value={nairaToKobo(Number(loan.amount))} />
        </Figure>
        <Figure
          label="Monthly repayment"
          hint={
            <>
              Total <MoneyText value={repayment.total} />
            </>
          }
        >
          <MoneyText value={repayment.monthly} />
        </Figure>
        <Figure label="Tenor" hint={`${Number(loan.interest_rate).toFixed(2)}% flat a month`}>
          {loan.tenor_months} months
        </Figure>
        <Figure label="Branch" hint={regionName(loan)}>
          {loan.branch.name}
        </Figure>
      </dl>

      <div className="border-t border-border/70 px-5 py-4 sm:px-6">
        <StageTrack loan={loan} />
      </div>
      {footer}
    </section>
  )
}
