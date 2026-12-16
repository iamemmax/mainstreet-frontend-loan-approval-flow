import type {
  AppraisalAssessment,
  AppraisalFigures,
  AppraisalParameter,
  AppraisalStatus,
} from "@/features/api/types/loans/appraisal-analysis.types"
import { figure, type AppraisalSources } from "./appraisal-figures"
import { monthLabel } from "./credit-analysis"

/**
 * The credit parameters judged against their limits from the live figures, as the API judges them: the limit itself
 * passes, a divisor of zero or less can't be worked out, and a missing input needs figures.
 */

/** One credit parameter's rule: where its value is, its limit, and how it reads. */
interface ParameterRule {
  parameter: string
  label: string
  key: keyof AppraisalFigures
  limit: number
  type: "max" | "min"
  isRatio?: boolean
}

const PARAMETER_RULES: ParameterRule[] = [
  { parameter: "DEBT_TO_INCOME", label: "Debt to income", key: "debt_to_income_percent", limit: 35, type: "max" },
  {
    parameter: "ASSET_TO_LOAN",
    label: "Asset to loan",
    key: "asset_to_loan_ratio",
    limit: 2,
    type: "min",
    isRatio: true,
  },
  { parameter: "GEARING", label: "Gearing", key: "gearing_percent", limit: 50, type: "max" },
  {
    parameter: "COLLATERAL_COVER",
    label: "Collateral cover",
    key: "tangible_collateral_coverage",
    limit: 100,
    type: "min",
  },
]

const STATUS_LABELS: Record<AppraisalStatus, string> = {
  WITHIN_LIMIT: "Within limit",
  OUTSIDE_LIMIT: "Outside limit",
  NEEDS_FIGURES: "Needs figures",
  NOT_CALCULATED: "Not calculated",
}

/** Why a parameter reads as it does, in a line. */
const STATUS_REASONS: Record<AppraisalStatus, string> = {
  WITHIN_LIMIT: "Within the limit.",
  OUTSIDE_LIMIT: "Outside the limit.",
  NEEDS_FIGURES: "Enter the figures it's worked out from.",
  NOT_CALCULATED: "Can't be worked out: what it divides by is zero or less.",
}

/** "28.33%" or "2.50 : 1". */
function displayOf(value: number, rule: ParameterRule): string {
  return rule.isRatio ? `${value.toFixed(2)} : 1` : `${value.toFixed(2)}%`
}

/** One parameter against its limit; the limit itself passes. */
function judge(rule: ParameterRule, figures: AppraisalFigures): AppraisalParameter {
  const text = figures[rule.key]
  const value = text === null ? null : Number(text)
  let status: AppraisalStatus = "NEEDS_FIGURES"
  if (value !== null && Number.isNaN(value)) status = "NOT_CALCULATED"
  else if (value !== null) {
    const passes = rule.type === "max" ? value <= rule.limit : value >= rule.limit
    status = passes ? "WITHIN_LIMIT" : "OUTSIDE_LIMIT"
  }
  const hasValue = value !== null && !Number.isNaN(value)
  return {
    parameter: rule.parameter,
    label: rule.label,
    display: hasValue ? displayOf(value, rule) : null,
    threshold_display: rule.isRatio ? `${rule.type} ${rule.limit} : 1` : `${rule.type} ${rule.limit}%`,
    status,
    status_label: STATUS_LABELS[status],
    reason: STATUS_REASONS[status],
  }
}

/** Overall: outside if any parameter is, within only if all are; otherwise what's holding it up. */
function overallStatus(parameters: AppraisalParameter[]): AppraisalStatus {
  const statuses = parameters.map((parameter) => parameter.status)
  if (statuses.includes("OUTSIDE_LIMIT")) return "OUTSIDE_LIMIT"
  if (statuses.every((status) => status === "WITHIN_LIMIT")) return "WITHIN_LIMIT"
  if (statuses.includes("NEEDS_FIGURES")) return "NEEDS_FIGURES"
  return "NOT_CALCULATED"
}

/** "Outside the limit: Debt to income. Within the limit: Gearing." */
function summaryOf(parameters: AppraisalParameter[]): string {
  const groups: [AppraisalStatus, string][] = [
    ["OUTSIDE_LIMIT", "Outside the limit"],
    ["WITHIN_LIMIT", "Within the limit"],
    ["NEEDS_FIGURES", "Needs figures"],
    ["NOT_CALCULATED", "Not calculated"],
  ]
  const lines: string[] = []
  for (const [status, heading] of groups) {
    const labels = parameters.filter((parameter) => parameter.status === status).map((parameter) => parameter.label)
    if (labels.length > 0) lines.push(`${heading}: ${labels.join(", ")}.`)
  }
  return lines.join(" ")
}

/** What each appraisal input is called, for the list of figures still needed. */
const INPUT_LABELS: Record<keyof AppraisalSources["appraisal"], string | null> = {
  cash_at_bank: "Cash at bank",
  stock: "Stock",
  prepayment: "Prepayment",
  fixed_assets: "Fixed assets",
  profit_margin_percent: "Gross profit margin",
  monthly_expenses: "Monthly business expenses",
  recommended_amount: "Recommended amount",
  interest_rate: "Interest rate",
  tenor_months: "Proposed tenor",
  // Optional: no hypothecated stock is fine.
  stock_hypothecation_value: null,
}

/** The inputs still blank, and the turnover months no account has a figure for. */
function missingFigures(sources: AppraisalSources): AppraisalAssessment["missing_figures"] {
  const missing: AppraisalAssessment["missing_figures"] = []
  for (const [field, label] of Object.entries(INPUT_LABELS)) {
    const value = sources.appraisal[field as keyof AppraisalSources["appraisal"]]
    if (label !== null && figure(value) === null) missing.push({ field, label })
  }
  for (const month of sources.turnoverMonths) {
    const hasFigure = sources.accounts.some(
      (account) => figure(account.months.find((entry) => entry.month === month)?.inflow) !== null,
    )
    if (!hasFigure) missing.push({ field: `bank_turnover.${month}`, label: `Turnover for ${monthLabel(month)}` })
  }
  return missing
}

/** The four credit parameters against their limits, and overall, from the live figures. */
export function appraisalAssessment(
  sources: AppraisalSources,
  figures: AppraisalFigures,
  note: string,
): AppraisalAssessment {
  const parameters = PARAMETER_RULES.map((rule) => judge(rule, figures))
  const status = overallStatus(parameters)
  return {
    status,
    status_label: STATUS_LABELS[status],
    summary: summaryOf(parameters),
    missing_figures: missingFigures(sources),
    parameters,
    note,
  }
}
