import type { z } from "zod"
import type {
  APPRAISAL_STATUSES,
  appraisalAnalysisResponseSchema,
  appraisalAnalysisSchema,
  appraisalAssessmentSchema,
  appraisalFiguresSchema,
  appraisalInputsSchema,
  appraisalParameterSchema,
  bankTurnoverSchema,
  borrowingSchema,
  collateralAppraisalSchema,
  FACILITY_STATUSES,
  LOAN_CLASSIFICATIONS,
  turnoverMonthSchema,
} from "../../schemas/loans/appraisal-analysis.schema"

export type LoanClassification = (typeof LOAN_CLASSIFICATIONS)[number]

export type FacilityStatus = (typeof FACILITY_STATUSES)[number]

export type AppraisalStatus = (typeof APPRAISAL_STATUSES)[number]

export type AppraisalInputs = z.infer<typeof appraisalInputsSchema>

export type Borrowing = z.infer<typeof borrowingSchema>

export type TurnoverMonth = z.infer<typeof turnoverMonthSchema>

export type BankTurnoverVersion = z.infer<typeof bankTurnoverSchema>

export type CollateralAppraisal = z.infer<typeof collateralAppraisalSchema>

export type AppraisalFigures = z.infer<typeof appraisalFiguresSchema>

export type AppraisalParameter = z.infer<typeof appraisalParameterSchema>

export type AppraisalAssessment = z.infer<typeof appraisalAssessmentSchema>

export type AppraisalAnalysis = z.infer<typeof appraisalAnalysisSchema>

export type AppraisalAnalysisResponse = z.infer<typeof appraisalAnalysisResponseSchema>

/** The appraisal inputs as sent (AppraisalInputsInRequest). Naira and percents as decimal strings; null clears one. */
export interface AppraisalInputsBody {
  cash_at_bank?: string | null
  stock?: string | null
  prepayment?: string | null
  fixed_assets?: string | null
  /** 0–100. */
  profit_margin_percent?: string | null
  monthly_expenses?: string | null
  /** Above 0. */
  recommended_amount?: string | null
  /** Monthly flat rate, 0–100. */
  interest_rate?: string | null
  /** At least 1. */
  tenor_months?: number | null
  stock_hypothecation_value?: string | null
}

/** One borrowing as sent: with `id` it's updated, without it's added; ones left out are removed. */
export interface BorrowingBody {
  id?: string
  /** External borrowings only, and required there. */
  institution?: string
  /** ISO date. */
  start_date: string | null
  end_date: string | null
  amount: string
  monthly_rental: string
  tenor_months: number | null
  outstanding_balance: string
  /** Blank when not known. */
  classification: LoanClassification | ""
  /** OPEN or CLOSED; blank when not known. */
  status?: FacilityStatus | ""
}

/** The bank turnover as sent: every account, each month at most once. Saved as a new version when it differs. */
export interface BankTurnoverBody {
  accounts: {
    bank_name: string
    account_number: string
    months: { month: string; inflow: string | null; transaction_count: number | null }[]
  }[]
}

/** One collateral's forced-sale value, address and vehicle particulars as sent; only the fields sent change. */
export interface CollateralAppraisalBody {
  id: string
  forced_sale_value: string | null
  /** Sent ahead of the API: it isn't saved until the backend adds `address` to collateral. */
  address: string
  chassis_number: string
  registration_number: string
  colour: string
  year: number | null
}

/** PUT /loans/{id}/appraisal-analysis/ (AppraisalAnalysisInRequest): a section left out stays as it is. */
export interface AppraisalAnalysisBody {
  appraisal?: AppraisalInputsBody
  internal_borrowings?: BorrowingBody[]
  external_borrowings?: BorrowingBody[]
  bank_turnover?: BankTurnoverBody
  collaterals?: CollateralAppraisalBody[]
}

/** What saving the appraisal needs: the application and the sections that changed. */
export interface SaveAppraisalAnalysisInput {
  id: string
  body: AppraisalAnalysisBody
}
