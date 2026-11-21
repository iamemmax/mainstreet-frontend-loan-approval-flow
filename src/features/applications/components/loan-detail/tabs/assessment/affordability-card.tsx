"use client"

import { CircleCheck, TriangleAlert } from "lucide-react"
import { MoneyText } from "@/components/shared/money-text"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { Affordability } from "@/features/api/types/loans/loan-assessment.types"
import { formatNaira, nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"

/** A naira decimal from the API as kobo. */
const kobo = (value: string) => nairaToKobo(Number(value))

/** One line of the working: label left, amount right. */
function Line({
  label,
  value,
  strong,
  note,
  danger,
}: {
  label: string
  value: number
  strong?: boolean
  note?: string
  danger?: boolean
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3 px-4 py-2.5", strong && "bg-muted/40 font-semibold")}>
      <dt className={cn(!strong && "text-muted-foreground")}>
        {label}
        {note && <span className="block text-xs font-normal text-muted-foreground">{note}</span>}
      </dt>
      <dd className={cn(danger && "text-destructive")}>
        <MoneyText value={value} />
      </dd>
    </div>
  )
}

/** Whether the borrower can afford the loan, as the bank worked it out from the analysed statements. */
export function AffordabilityCard({ affordability: a }: { affordability: Affordability }) {
  const limitPercent = Math.round(Number(a.repayment_limit_percent))
  const left = kobo(a.disposable_income)
  const existing = kobo(a.other_loan_repayments)
  const repayment = kobo(a.this_loan_repayment)
  const spare = kobo(a.spare_before_limit)
  const ratio = a.repayment_ratio_percent === null ? null : Math.round(Number(a.repayment_ratio_percent))
  const ok = a.is_affordable
  const width = (value: number) => `${left > 0 ? Math.min(100, Math.max(0, (value / left) * 100)) : 0}%`
  const bureau = a.bureau_loan_repayments === null ? null : kobo(a.bureau_loan_repayments)

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Can they afford it?</CardTitle>
        <CardDescription>
          All loan repayments together should take no more than {limitPercent}% of the money left after living costs.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div
          className={cn("flex items-start gap-3 rounded-xl p-4", ok ? "bg-success/[0.07]" : "bg-destructive/[0.06]")}
        >
          {ok ? (
            <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
          ) : (
            <TriangleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
          )}
          <div className="space-y-0.5">
            <p className={cn("font-semibold", ok ? "text-success" : "text-destructive")}>
              {ratio === null
                ? "No: living costs use up all the income"
                : ok
                  ? `Yes: repayments take ${ratio}% of what's left`
                  : `No: repayments would take ${ratio}% of what's left`}
            </p>
            <p className="text-[13px] text-muted-foreground">
              {ok
                ? `${formatNaira(spare)} a month could still go to repayments before the ${limitPercent}% limit.`
                : `${formatNaira(Math.abs(spare))} a month over the ${limitPercent}% limit. A smaller amount or a longer tenor would bring it down.`}
            </p>
          </div>
        </div>

        {left > 0 && (
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground">
              Each month, of the {formatNaira(left)} left after living costs:
            </div>
            <div className="relative">
              <div className="flex h-3 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-muted-foreground/50" style={{ width: width(existing) }} />
                <div
                  className={cn("h-full", ok ? "bg-primary" : "bg-destructive")}
                  style={{ width: width(repayment) }}
                />
              </div>
              <span
                aria-hidden
                className="absolute -top-1 h-5 w-0.5 rounded-full bg-foreground/70"
                style={{ left: `${limitPercent}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1.5">
                <span className={cn("size-2 rounded-full", ok ? "bg-primary" : "bg-destructive")} />
                This loan
                <span className="ml-2 size-2 rounded-full bg-muted-foreground/50" />
                Other loans
              </span>
              <span className="text-muted-foreground">Line marks the {limitPercent}% limit</span>
            </div>
          </div>
        )}

        <dl className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/80 text-sm">
          <div className="bg-muted/40 px-4 py-2 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
            How it&apos;s worked out
          </div>
          <Line label="Money coming in each month (net)" value={kobo(a.net_monthly_income)} />
          <Line label="Minus living costs" value={-kobo(a.monthly_living_costs)} />
          <Line label="Left after living costs" value={left} strong />
          <Line label={`Limit: ${limitPercent}% of what's left`} value={kobo(a.repayment_limit)} />
          <Line
            label="Other loan repayments"
            value={existing}
            note={
              bureau !== null && bureau !== existing
                ? `The credit history shows ${formatNaira(bureau)} a month`
                : undefined
            }
          />
          <Line label="This loan's repayment" value={repayment} />
          <Line label="All loan repayments" value={kobo(a.total_loan_repayments)} strong danger={!ok} />
          <Line label="Free after all repayments" value={kobo(a.free_after_repayments)} />
        </dl>
      </CardContent>
    </Card>
  )
}
