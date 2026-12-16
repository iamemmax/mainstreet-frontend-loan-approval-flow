import { z } from "zod"
import { responseFields } from "../common/response.schema"
import { userSummarySchema } from "../common/summary.schema"

/*
 * Read leniently: the appraisal is a large, new response, and one odd field (a number where the docs say a decimal
 * string, a null where they say a list) must not stop the whole tab from loading.
 */

/** A decimal as text, e.g. "250000.00"; null when not entered or not worked out. Numbers are taken too. */
const decimal = z
  .union([z.string(), z.number()])
  .nullish()
  .transform((value) => (value === null || value === undefined ? null : String(value)))

/** A decimal that should always be there; missing reads as "0". */
const requiredDecimal = decimal.transform((value) => value ?? "0")

/** Text; null or missing reads as empty. */
const text = z
  .string()
  .nullish()
  .transform((value) => value ?? "")

/** A whole number, or null. */
const integer = z
  .number()
  .nullish()
  .transform((value) => value ?? null)

/** A list; null or missing reads as empty. */
function list<Item extends z.ZodType>(item: Item) {
  return z
    .array(item)
    .nullish()
    .transform((value) => value ?? [])
}

/** A user; anything that isn't one reads as nobody. */
const person = userSummarySchema.nullish().catch(null)

export const LOAN_CLASSIFICATIONS = ["PERFORMING", "WATCHLIST", "SUBSTANDARD", "DOUBTFUL", "LOST"] as const

export const LOAN_CLASSIFICATION_LABELS: Record<(typeof LOAN_CLASSIFICATIONS)[number], string> = {
  PERFORMING: "Performing",
  WATCHLIST: "Watchlist",
  SUBSTANDARD: "Substandard",
  DOUBTFUL: "Doubtful",
  LOST: "Lost",
}

export const FACILITY_STATUSES = ["OPEN", "CLOSED"] as const

/** Shown as open or closed, as on the bank's CAM; the API's values are OPEN and CLOSED. */
export const FACILITY_STATUS_LABELS: Record<(typeof FACILITY_STATUSES)[number], string> = {
  OPEN: "Open",
  CLOSED: "Closed",
}

export const APPRAISAL_STATUSES = ["WITHIN_LIMIT", "OUTSIDE_LIMIT", "NEEDS_FIGURES", "NOT_CALCULATED"] as const

/** A status; one the app doesn't know reads as "needs figures", the neutral one. */
const appraisalStatus = z.enum(APPRAISAL_STATUSES).catch("NEEDS_FIGURES")

/** The appraisal's inputs as saved (AppraisalInputsOut). Naira unless the name says otherwise. */
export const appraisalInputsSchema = z.object({
  cash_at_bank: decimal,
  stock: decimal,
  prepayment: decimal,
  fixed_assets: decimal,
  /** Gross profit margin, percent 0–100. */
  profit_margin_percent: decimal,
  /** Business expenses a month. */
  monthly_expenses: decimal,
  recommended_amount: decimal,
  /** Monthly flat rate, percent 0–100. */
  interest_rate: decimal,
  tenor_months: integer,
  /** Forced-sale value of stock pledged on top of the collaterals. */
  stock_hypothecation_value: decimal,
  updated_by: person,
  /** ISO date-time. */
  updated_at: text,
})

/** One loan the applicant has or had (InternalBorrowingOut / ExternalBorrowingOut). Money is naira. */
export const borrowingSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  /** The bank or lender; only on external borrowings. */
  institution: text,
  /** ISO date. */
  start_date: z
    .string()
    .nullish()
    .transform((value) => value ?? null),
  end_date: z
    .string()
    .nullish()
    .transform((value) => value ?? null),
  amount: requiredDecimal,
  monthly_rental: requiredDecimal,
  tenor_months: integer,
  outstanding_balance: requiredDecimal,
  /** Blank when not known. */
  classification: z.union([z.enum(LOAN_CLASSIFICATIONS), z.literal("")]).catch(""),
  /** Only on internal borrowings; blank when not known. */
  status: z.union([z.enum(FACILITY_STATUSES), z.literal("")]).catch(""),
})

/** One month's credits into one account, or consolidated across them (TurnoverMonthOut). */
export const turnoverMonthSchema = z.object({
  /** "2026-05". */
  month: z.string(),
  /** Naira; null when not entered. */
  inflow: decimal,
  /** Number of credits, for information only. */
  transaction_count: integer,
})

/** One bank account's six months (TurnoverAccountOut). */
export const turnoverAccountSchema = z.object({
  bank_name: text,
  account_number: text,
  months: list(turnoverMonthSchema),
})

export const BANK_TURNOVER_SOURCES = ["MANUAL", "STATEMENT_ANALYSIS"] as const

/** One saved version of the bank turnover (BankTurnoverOut); the active one is what the figures use. */
export const bankTurnoverSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  version: z.number().catch(1),
  is_active: z.boolean().catch(false),
  /** MANUAL: entered by the credit analyst; STATEMENT_ANALYSIS: built from the analysed statements. */
  source: z.enum(BANK_TURNOVER_SOURCES).catch("MANUAL"),
  /** Null for a version built from the statements. */
  created_by: person,
  /** ISO date-time. */
  created_at: text,
  accounts: list(turnoverAccountSchema),
})

/** A collateral of the application with its forced-sale value and vehicle particulars (CollateralAppraisalOut). */
export const collateralAppraisalSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  /** Read as text, as on the application, so a type the app doesn't know never stops it loading. */
  collateral_type: text,
  collateral_type_label: text,
  owner: text,
  guarantor_name: z
    .string()
    .nullish()
    .transform((value) => value ?? null),
  name: text,
  description: text,
  /** Naira. */
  estimated_value: requiredDecimal,
  /** Naira; only collaterals with one count towards collateral cover. */
  forced_sale_value: decimal,
  /**
   * Where the collateral is: the land or building, or where a vehicle is kept. Not in the API yet; reads as empty
   * until the backend returns it.
   */
  address: text,
  chassis_number: text,
  registration_number: text,
  colour: text,
  year: integer,
})

/** What the system works out (AppraisalFiguresOut). Naira, percents and a ratio; null when it can't yet. */
export const appraisalFiguresSchema = z.object({
  total_assets: decimal,
  average_monthly_turnover: decimal,
  monthly_gross_profit: decimal,
  monthly_net_profit: decimal,
  monthly_installment: decimal,
  total_interest: decimal,
  total_repayment: decimal,
  total_external_rentals: decimal,
  total_monthly_rentals: decimal,
  total_outstanding_loans: decimal,
  total_collateral_value: decimal,
  debt_to_income_percent: decimal,
  gearing_percent: decimal,
  /** 2.00 is 2 : 1. */
  asset_to_loan_ratio: decimal,
  /** Total collateral value ÷ recommended amount × 100. */
  tangible_collateral_coverage: decimal,
})

/** One credit parameter against its threshold (AppraisalParameterOut). */
export const appraisalParameterSchema = z.object({
  /** DEBT_TO_INCOME, ASSET_TO_LOAN, GEARING, COLLATERAL_COVER; kept open for new ones. */
  parameter: z.string(),
  label: text,
  /** e.g. "28.33%" or "2.50 : 1"; null when there's no value. */
  display: z
    .string()
    .nullish()
    .transform((value) => value ?? null),
  /** e.g. "max 35%". */
  threshold_display: text,
  status: appraisalStatus,
  status_label: text,
  reason: text,
})

/** Every parameter against its threshold, and overall (AppraisalAssessmentOut). */
export const appraisalAssessmentSchema = z.object({
  /** OUTSIDE_LIMIT if any parameter is; WITHIN_LIMIT only if all are. */
  status: appraisalStatus,
  status_label: text,
  summary: text,
  /** The inputs still needed, e.g. { field: "cash_at_bank", label: "Cash at bank" }. */
  missing_figures: list(z.object({ field: z.string(), label: text })),
  parameters: list(appraisalParameterSchema),
  /** The analysis approves or declines nothing. */
  note: text,
})

/** Before anything is worked out: every figure unknown. */
const NO_FIGURES = appraisalFiguresSchema.parse({})

/** Before anything is assessed. */
const NOT_ASSESSED = appraisalAssessmentSchema.parse({ status: "NEEDS_FIGURES" })

/** The terms applied for, for reference (LoanTermsOut). */
export const loanTermsSchema = z.object({
  amount: requiredDecimal,
  tenor_months: integer,
  interest_rate: requiredDecimal,
  monthly_repayment: decimal,
})

/** GET and PUT /loans/{id}/appraisal-analysis/ (AppraisalAnalysisOut): what's entered, then what's worked out. */
export const appraisalAnalysisSchema = z.object({
  loan_id: text,
  reference: text,
  stage: text,
  status: text,
  /** The credit analyst holding it; null until one does. */
  credit_analyst: person,
  loan_terms: loanTermsSchema,
  /** An appraisal has been saved. */
  saved: z.boolean().catch(false),
  /** False when the figures were worked out for this response only; the next save stores them. */
  up_to_date: z.boolean().catch(false),
  /** ISO date-time. */
  calculated_at: z
    .string()
    .nullish()
    .transform((value) => value ?? null),
  /** The six turnover months, oldest first, e.g. "2026-05". */
  turnover_months: list(z.string()),
  /** Null until entered. */
  appraisal: appraisalInputsSchema.nullish().transform((value) => value ?? null),
  internal_borrowings: list(borrowingSchema),
  external_borrowings: list(borrowingSchema),
  /** Every version, newest first. */
  bank_turnovers: list(bankTurnoverSchema),
  collaterals: list(collateralAppraisalSchema),
  calculated: appraisalFiguresSchema.nullish().transform((value) => value ?? NO_FIGURES),
  assessment: appraisalAssessmentSchema.nullish().transform((value) => value ?? NOT_ASSESSED),
})

/** GET and PUT /loans/{id}/appraisal-analysis/ */
export const appraisalAnalysisResponseSchema = z.object({ ...responseFields, data: appraisalAnalysisSchema })
