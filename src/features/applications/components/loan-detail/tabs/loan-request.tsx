"use client"

import { Quote } from "lucide-react"
import type { ReactNode } from "react"
import { MoneyText } from "@/components/shared/money-text"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatDate, formatDateTime, formatRelative } from "@/lib/format/date"
import { nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { GroupLabel, Section } from "../../detail/ui"
import { flatRepayment } from "../../loans/repayment"
import { nameOf, titleCase } from "../format"

/** Label left, value right: one line of a list that never wraps a long name under its label. */
function Line({ label, children, swatch }: { label: string; children: ReactNode; swatch?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
      <dt className="flex shrink-0 items-center gap-2 text-muted-foreground">
        {swatch && <span aria-hidden className={cn("size-2 rounded-full", swatch)} />}
        {label}
      </dt>
      <dd className="min-w-0 truncate text-right font-medium">{children}</dd>
    </div>
  )
}

/** What's being asked for and why, what it costs, and where it was booked. */
export function LoanRequest({ loan }: { loan: LoanDetail }) {
  const principal = nairaToKobo(Number(loan.amount))
  const repayment = flatRepayment(loan.amount, loan.tenor_months, loan.interest_rate)
  // The share of the total that's the amount borrowed, for the split bar.
  const principalShare = repayment.total > 0 ? (principal / repayment.total) * 100 : 100
  const rate = `${Number(loan.interest_rate).toFixed(2)}% flat`

  return (
    <Section title="Loan request">
      <div className="space-y-6">
        <figure className="flex gap-3 rounded-xl bg-muted/50 px-4 py-3.5">
          <Quote className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
          <div className="min-w-0">
            <figcaption className="text-xs text-muted-foreground">Purpose</figcaption>
            <blockquote className="mt-0.5 text-[15px] font-medium break-words whitespace-pre-line">
              {loan.purpose || "—"}
            </blockquote>
          </div>
        </figure>

        <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] @4xl:gap-0 @4xl:divide-x @4xl:[&>div:first-child]:pr-8 @4xl:[&>div+div]:pl-8">
          <div>
            <GroupLabel>Repayment</GroupLabel>
            <div className="flex flex-wrap items-baseline gap-x-2">
              <MoneyText value={repayment.monthly} className="text-3xl font-bold tracking-tight" />
              <span className="text-sm text-muted-foreground">a month</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {loan.tenor_months} months at {rate} on {loan.loan_product.name}
            </p>

            <div
              className="mt-5 flex h-2 overflow-hidden rounded-full bg-muted"
              role="img"
              aria-label={`Principal is ${Math.round(principalShare)}% of the total repayable`}
            >
              <span className="bg-primary" style={{ width: `${principalShare}%` }} />
              <span className="flex-1 bg-brand-accent" />
            </div>
            <dl className="mt-2 divide-y">
              <Line label="Principal" swatch="bg-primary">
                <MoneyText value={principal} />
              </Line>
              <Line label="Interest" swatch="bg-brand-accent">
                <MoneyText value={repayment.interest} />
              </Line>
              <Line label="Total repayable">
                <MoneyText value={repayment.total} className="font-semibold" />
              </Line>
            </dl>
          </div>

          <div>
            <GroupLabel>Origination</GroupLabel>
            <dl className="divide-y">
              <Line label="Branch">{loan.branch.name}</Line>
              <Line label="Channel">Branch</Line>
              <Line label="Relationship officer">{titleCase(nameOf(loan.relationship_officer))}</Line>
              {/* The API has no agents yet, so every application comes direct. */}
              <Line label="Referring agent">Direct</Line>
              <Line label="Submitted">{formatDate(loan.created_at)}</Line>
              <Line label="Last updated">
                <time dateTime={loan.updated_at} title={formatDateTime(loan.updated_at)}>
                  {formatRelative(loan.updated_at)}
                </time>
              </Line>
            </dl>
          </div>
        </div>
      </div>
    </Section>
  )
}
