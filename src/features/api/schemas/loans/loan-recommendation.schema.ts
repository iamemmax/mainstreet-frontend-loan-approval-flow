import { z } from "zod"
import { responseFields } from "../common/response.schema"
import { userSummarySchema } from "../common/summary.schema"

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

/** GET /loans/{id}/recommendation/: null until one is saved. */
export const loanRecommendationGetResponseSchema = z.object({
  ...responseFields,
  data: recommendationSchema.nullable(),
})

/** PUT /loans/{id}/recommendation/ */
export const loanRecommendationResponseSchema = z.object({ ...responseFields, data: recommendationSchema })
