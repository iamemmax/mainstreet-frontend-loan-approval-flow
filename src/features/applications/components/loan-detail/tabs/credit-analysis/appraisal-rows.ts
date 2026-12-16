import type { AppraisalFigures } from "@/features/api/types/loans/appraisal-analysis.types"
import type { AppraisalFormValues } from "./schema"

/** How a worked-out value reads: naira, a percent, or a ratio such as "2.50 : 1". */
export type LineFormat = "money" | "percent" | "ratio"

/** A line the analyst types into. */
export interface InputRow {
  name: `appraisal.${keyof AppraisalFormValues["appraisal"]}`
  label: string
  input: "amount" | "decimal" | "digits"
  /** Shown after the value when read only, e.g. "%". */
  suffix?: string
}

/** A line the system works out. `parameter` marks a credit parameter, judged against `limit`. */
export interface FigureRow {
  key: keyof AppraisalFigures
  label: string
  format?: LineFormat
  isTotal?: boolean
  parameter?: string
  /** The credit parameter's limit, e.g. "max 35%". */
  limit?: string
}

/** A titled block of rows in a sheet table. */
export interface RowGroup<Row> {
  title: string
  rows: Row[]
}

/** What the analyst enters, in the CAM's order: the payload's `appraisal` section. */
export const INPUT_GROUPS: RowGroup<InputRow>[] = [
  {
    title: "Assets",
    rows: [
      { name: "appraisal.cash_at_bank", label: "Cash at bank", input: "amount" },
      { name: "appraisal.stock", label: "Stock", input: "amount" },
      { name: "appraisal.prepayment", label: "Prepayment", input: "amount" },
      { name: "appraisal.fixed_assets", label: "Fixed assets", input: "amount" },
    ],
  },
  {
    title: "Business",
    rows: [
      { name: "appraisal.profit_margin_percent", label: "Margin (%)", input: "decimal", suffix: "%" },
      { name: "appraisal.monthly_expenses", label: "Monthly expenses", input: "amount" },
    ],
  },
  {
    title: "Terms",
    rows: [
      { name: "appraisal.recommended_amount", label: "Recommended amount", input: "amount" },
      { name: "appraisal.interest_rate", label: "Interest rate (% a month)", input: "decimal", suffix: "%" },
      { name: "appraisal.tenor_months", label: "Proposed tenor (months)", input: "digits" },
    ],
  },
  {
    title: "Collateral",
    rows: [{ name: "appraisal.stock_hypothecation_value", label: "Stock hypothecation", input: "amount" }],
  },
]

/** What's worked out from it, in the CAM's order, with the credit parameters last. */
export const FIGURE_GROUPS: RowGroup<FigureRow>[] = [
  {
    title: "Assets and profit",
    rows: [
      { key: "total_assets", label: "Total assets", isTotal: true },
      { key: "average_monthly_turnover", label: "Monthly turnover" },
      { key: "monthly_gross_profit", label: "Monthly gross profit" },
      { key: "monthly_net_profit", label: "Net profit", isTotal: true },
    ],
  },
  {
    title: "Repayment and collateral",
    rows: [
      { key: "monthly_installment", label: "Mainstreet installment" },
      { key: "total_interest", label: "Total interest" },
      { key: "total_repayment", label: "Total repayment" },
      { key: "total_external_rentals", label: "Total external rental" },
      { key: "total_monthly_rentals", label: "Total rental", isTotal: true },
      { key: "total_outstanding_loans", label: "Total outstanding loan" },
      { key: "total_collateral_value", label: "Collateral valuation" },
    ],
  },
  {
    title: "Credit parameters",
    rows: [
      {
        key: "debt_to_income_percent",
        label: "Debt to income",
        format: "percent",
        parameter: "DEBT_TO_INCOME",
        limit: "max 35%",
      },
      {
        key: "asset_to_loan_ratio",
        label: "Asset to loan",
        format: "ratio",
        parameter: "ASSET_TO_LOAN",
        limit: "min 2 : 1",
      },
      { key: "gearing_percent", label: "Gearing", format: "percent", parameter: "GEARING", limit: "max 50%" },
      {
        key: "tangible_collateral_coverage",
        label: "Tangible coverage",
        format: "percent",
        parameter: "COLLATERAL_COVER",
        limit: "collateral · min 100%",
      },
    ],
  },
]
