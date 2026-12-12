import type { z } from "zod"
import type {
  loanRecommendationGetResponseSchema,
  loanRecommendationResponseSchema,
  RECOMMENDATION_DECISIONS,
  recommendationSchema,
} from "../../schemas/loans/loan-recommendation.schema"

export type RecommendationDecision = (typeof RECOMMENDATION_DECISIONS)[number]

export type LoanRecommendation = z.infer<typeof recommendationSchema>

export type LoanRecommendationGetResponse = z.infer<typeof loanRecommendationGetResponseSchema>

export type LoanRecommendationResponse = z.infer<typeof loanRecommendationResponseSchema>

/** PUT /loans/{id}/recommendation/ (LoanRecommendationIn). */
export interface LoanRecommendationInput {
  decision: RecommendationDecision
  /** Why, or the conditions; at most 5,000 characters. */
  reason: string
}

/** PUT /loans/{id}/recommendation/: the application and the recommendation. */
export interface SaveLoanRecommendationInput {
  id: string
  input: LoanRecommendationInput
}
