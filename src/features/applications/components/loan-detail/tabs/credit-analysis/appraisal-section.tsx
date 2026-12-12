import type { ReactNode } from "react"
import { MoneyText } from "@/components/shared/money-text"
import type { AppraisalFigures } from "@/features/api/types/loans/appraisal-analysis.types"
import { nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { AnalysisInput } from "./fields"

/** The appraisal's inputs, in the sheet's order, each with its kind. Stock hypothecation is under collateral. */
const INPUTS = [
  { name: "appraisal.cash_at_bank", label: "Cash at bank", kind: "amount" },
  { name: "appraisal.stock", label: "Stock", kind: "amount" },
  { name: "appraisal.prepayment", label: "Prepayment", kind: "amount" },
  { name: "appraisal.fixed_assets", label: "Fixed assets", kind: "amount" },
  { name: "appraisal.profit_margin_percent", label: "Gross profit margin (%)", kind: "decimal" },
  { name: "appraisal.monthly_expenses", label: "Monthly business expenses", kind: "amount" },
  { name: "appraisal.recommended_amount", label: "Recommended amount", kind: "amount" },
  { name: "appraisal.interest_rate", label: "Interest rate (% a month, flat)", kind: "decimal" },
  { name: "appraisal.tenor_months", label: "Proposed tenor (months)", kind: "digits" },
] as const

/** The worked-out lines, in the sheet's order; totals in bold. */
const LINES: { key: keyof AppraisalFigures; label: string; isTotal?: boolean }[] = [
  { key: "total_assets", label: "Total assets", isTotal: true },
  { key: "average_monthly_turnover", label: "Average monthly turnover" },
  { key: "monthly_gross_profit", label: "Monthly gross profit" },
  { key: "monthly_net_profit", label: "Monthly net profit", isTotal: true },
  { key: "monthly_installment", label: "Mainstreet installment" },
  { key: "total_external_rentals", label: "Rentals on other loans" },
  { key: "total_monthly_rentals", label: "Total monthly rentals", isTotal: true },
  { key: "total_outstanding_loans", label: "Outstanding on other loans" },
  { key: "total_collateral_value", label: "Total collateral valuation" },
  { key: "total_repayment", label: "Total repayment" },
]

/** Naira from the API as money text, or a dash when it can't be worked out yet. */
export function NairaFigure({ value }: { value: string | null }) {
  if (value === null) return <span className="text-muted-foreground">—</span>
  return <MoneyText value={nairaToKobo(Number(value))} />
}

/** One line of the worked-out side: a label and its value, the totals in bold. */
function Line({ label, value, isTotal }: { label: string; value: ReactNode; isTotal?: boolean }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4 py-2", isTotal && "font-semibold")}>
      <dt className={cn(!isTotal && "text-muted-foreground")}>{label}</dt>
      <dd className="text-right tabular-nums">{value}</dd>
    </div>
  )
}

/** The figures the system worked out from the appraisal, the history, the turnover and the collateral. */
export function AppraisalFiguresList({ figures }: { figures: AppraisalFigures }) {
  return (
    <dl className="divide-y divide-border/70 rounded-xl bg-muted/40 px-4 text-sm">
      {LINES.map((line) => (
        <Line
          key={line.key}
          label={line.label}
          value={<NairaFigure value={figures[line.key]} />}
          isTotal={line.isTotal}
        />
      ))}
    </dl>
  )
}

/**
 * The appraisal: what the analyst enters on the left, what's worked out from it on the right, updated as they type.
 */
export function AppraisalSection({ figures, isDirty }: { figures: AppraisalFigures; isDirty: boolean }) {
  return (
    <div className="grid gap-6 @3xl:grid-cols-2">
      <div className="grid content-start gap-x-4 gap-y-3 @lg:grid-cols-2">
        {INPUTS.map((input) => (
          <label key={input.name} className="block">
            <span className="mb-1 block text-xs text-muted-foreground">{input.label}</span>
            <AnalysisInput name={input.name} label={input.label} kind={input.kind} />
          </label>
        ))}
      </div>
      <div className="space-y-2">
        <AppraisalFiguresList figures={figures} />
        {isDirty && (
          <p className="text-xs text-muted-foreground">Updated as you type. Save to store them with the appraisal.</p>
        )}
      </div>
    </div>
  )
}
