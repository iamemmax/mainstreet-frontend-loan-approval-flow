import { z } from "zod"
import { responseFields } from "../common/response.schema"
import { userSummarySchema } from "../common/summary.schema"

/** A naira decimal from the API, e.g. "250000.00". */
const naira = z.string()

export const RISK_BANDS = ["LOW", "MEDIUM", "HIGH"] as const

/** One line of the scorecard (ScorecardFactorOut): what it added to the base score, and why. */
export const scorecardFactorSchema = z.object({
  /** AFFORDABILITY, IDENTITY_KYC, CREDIT_BUREAU, BUSINESS_TENURE, COLLATERAL; kept open for new factors. */
  factor: z.string(),
  factor_label: z.string(),
  /** Negative takes away. */
  points: z.number().int(),
  /** The most this factor can add. */
  max_points: z.number().int(),
  /** e.g. "12 years in operation". */
  note: z.string(),
})

/** The credit score from the statements' analysis (CreditScoreOut). */
export const creditScoreSchema = z.object({
  credit_score: z.number().int(),
  base_score: z.number().int(),
  max_score: z.number().int(),
  risk_band: z.enum(RISK_BANDS),
  risk_band_label: z.string(),
  /** The statements analysed. */
  statement_ids: z.array(z.string()),
  /** ISO date-time. */
  analysed_at: z.string(),
  scorecard: z.array(scorecardFactorSchema),
})

/** Whether the borrower can afford it (AffordabilityOut): the inputs, then what's worked out. Naira a month. */
export const affordabilitySchema = z.object({
  /** Money coming in each month (net), from the statements. */
  net_monthly_income: naira,
  monthly_living_costs: naira,
  other_loan_repayments: naira,
  /** Other loan repayments as the credit history shows them, for comparison. */
  bureau_loan_repayments: naira.nullable(),
  /** The most all repayments may take of what's left, e.g. "40.00". */
  repayment_limit_percent: naira,
  /** Left after living costs. */
  disposable_income: naira,
  this_loan_repayment: naira,
  total_loan_repayments: naira,
  /** The limit percent of what's left. */
  repayment_limit: naira,
  /** All repayments as a percent of what's left; null when nothing is left. */
  repayment_ratio_percent: naira.nullable(),
  /** How much more could go to repayments before the limit; negative when over. */
  spare_before_limit: naira,
  free_after_repayments: naira,
  is_affordable: z.boolean(),
})

export const RECOMMENDATION_DECISIONS = ["APPROVE", "APPROVE_WITH_CONDITIONS", "DECLINE"] as const
export const recommendationDecisionSchema = z.enum(RECOMMENDATION_DECISIONS)

/** The credit analyst's recommendation (RecommendationOut). */
export const recommendationSchema = z.object({
  decision: recommendationDecisionSchema,
  decision_label: z.string(),
  /** Why; for APPROVE_WITH_CONDITIONS, the conditions. */
  reason: z.string(),
  /** Who saved it last. */
  recommended_by: userSummarySchema.nullable(),
  /** ISO date-time. */
  saved_at: z.string(),
})

/** GET /loans/{id}/assessment/ (LoanAssessmentOut): each section is null until it exists. */
export const loanAssessmentSchema = z.object({
  loan_id: z.string(),
  reference: z.string(),
  stage: z.string(),
  /** Null until the statements are analysed. */
  credit_score: creditScoreSchema.nullable(),
  /** Null until the statements are analysed. */
  affordability: affordabilitySchema.nullable(),
  /** Null until the credit analyst saves one. */
  recommendation: recommendationSchema.nullable(),
})

/** GET /loans/{id}/assessment/ */
export const loanAssessmentResponseSchema = z.object({ ...responseFields, data: loanAssessmentSchema })

/** PUT /loans/{id}/recommendation/ body (LoanRecommendationIn). */
export const loanRecommendationInputSchema = z.object({
  decision: recommendationDecisionSchema,
  reason: z.string().trim().min(1, "Say why, or list the conditions").max(5000, "Keep it under 5,000 characters"),
})

/** PUT /loans/{id}/recommendation/ */
export const loanRecommendationResponseSchema = z.object({ ...responseFields, data: recommendationSchema })
