import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanRecommendationGetResponseSchema } from "@/features/api/schemas/loans/loan-recommendation.schema"
import type {
  LoanRecommendation,
  LoanRecommendationGetResponse,
} from "@/features/api/types/loans/loan-recommendation.types"

/** GET /api/v1/loans/{id}/recommendation/: the credit analyst's recommendation; null until one is saved. */
export async function fetchLoanRecommendationRequest(id: string): Promise<LoanRecommendation | null> {
  const { data } = await adminAxios.get<LoanRecommendationGetResponse>(`/api/v1/loans/${id}/recommendation/`)
  return loanRecommendationGetResponseSchema.parse(data).data
}

/** An application's recommendation. A failed load shows where it's used, with a retry. */
export function useLoanRecommendation(id: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_RECOMMENDATION, id],
    queryFn: () => fetchLoanRecommendationRequest(id),
    staleTime: 60_000,
  })
}
