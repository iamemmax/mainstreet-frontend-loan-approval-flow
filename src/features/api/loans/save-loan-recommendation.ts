import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanRecommendationResponseSchema } from "@/features/api/schemas/loans/loan-recommendation.schema"
import type {
  LoanRecommendation,
  LoanRecommendationResponse,
  SaveLoanRecommendationInput,
} from "@/features/api/types/loans/loan-recommendation.types"

/**
 * PUT /api/v1/loans/{id}/recommendation/: the credit analyst's recommendation (APPROVE, APPROVE_WITH_CONDITIONS or
 * DECLINE) with a reason. Saving again replaces it. Credit analysts only, at CREDIT_ANALYST; 409 at any other stage or
 * once cancelled.
 */
export async function saveLoanRecommendationRequest({
  id,
  input,
}: SaveLoanRecommendationInput): Promise<LoanRecommendation> {
  const body = { decision: input.decision, reason: input.reason.trim() }
  const { data } = await adminAxios.put<LoanRecommendationResponse>(`/api/v1/loans/${id}/recommendation/`, body)
  return loanRecommendationResponseSchema.parse(data).data
}

/** Saves the recommendation and shows it straight away. Failures go to the error modal. */
export function useSaveLoanRecommendation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveLoanRecommendationRequest,
    onSuccess: (recommendation, { id }) => {
      queryClient.setQueryData([...QUERY_KEYS.FETCH_LOAN_RECOMMENDATION, id], recommendation)
      // Every save is in the activity trail.
      void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_ACTIVITY, id] })
    },
  })
}
