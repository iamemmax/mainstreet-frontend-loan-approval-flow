"use client"

import { Copy } from "lucide-react"
import type { ReactNode } from "react"
import { toast } from "sonner"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatDate } from "@/lib/format/date"
import { LoanStatusBadge } from "../loans/loan-status-badge"
import { nameOf } from "./format"

/** Who and where the application stands on one line; the reference, product and date on the next. */
export function LoanSummary({ loan, actions }: { loan: LoanDetail; actions: ReactNode }) {
  const copy = () => {
    void navigator.clipboard?.writeText(loan.reference)
    toast.success(`Copied ${loan.reference}`)
  }

  return (
    <section
      aria-label="Application summary"
      className="@container rounded-2xl border border-border/80 bg-card shadow-[0_1px_2px_0_rgb(16_24_40/0.04)]"
    >
      <header className="px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-2xl font-bold tracking-tight">{nameOf(loan.loan_applicant)}</h1>
          <LoanStatusBadge loan={loan} />
        </div>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          <button
            type="button"
            onClick={copy}
            title="Copy reference"
            className="group inline-flex items-center gap-1 font-mono hover:text-foreground"
          >
            {loan.reference}
            <Copy className="size-3 opacity-50 group-hover:opacity-100" aria-hidden />
          </button>
          <span aria-hidden>·</span>
          <span>{loan.loan_product.name}</span>
          <span aria-hidden>·</span>
          <span>Applied {formatDate(loan.created_at, "d MMM yyyy")}</span>
        </p>
        {actions}
      </header>
    </section>
  )
}
