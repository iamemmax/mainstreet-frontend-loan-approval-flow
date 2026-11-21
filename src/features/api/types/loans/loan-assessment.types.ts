import type { z } from "zod"
import type {
  affordabilitySchema,
  creditScoreSchema,
  loanAssessmentResponseSchema,
  loanAssessmentSchema,
  loanRecommendationInputSchema,
  loanRecommendationResponseSchema,
  recommendationDecisionSchema,
  recommendationSchema,
  scorecardFactorSchema,
} from "../../schemas/loans/loan-assessment.schema"

export type ScorecardFactor = z.infer<typeof scorecardFactorSchema>
export type CreditScore = z.infer<typeof creditScoreSchema>
export type Affordability = z.infer<typeof affordabilitySchema>
export type RecommendationDecision = z.infer<typeof recommendationDecisionSchema>
export type LoanRecommendation = z.infer<typeof recommendationSchema>
export type LoanAssessment = z.infer<typeof loanAssessmentSchema>
export type LoanAssessmentResponse = z.infer<typeof loanAssessmentResponseSchema>
export type LoanRecommendationInput = z.infer<typeof loanRecommendationInputSchema>
export type LoanRecommendationResponse = z.infer<typeof loanRecommendationResponseSchema>

/** PUT /loans/{id}/recommendation/: the application and the recommendation. */
export interface SaveLoanRecommendationInput {
  id: string
  input: LoanRecommendationInput
}
