import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanAssessmentResponseSchema } from "@/features/api/schemas/loans/loan-assessment.schema"
import type { LoanAssessment, LoanAssessmentResponse } from "@/features/api/types/loans/loan-assessment.types"

/**
 * GET /api/v1/loans/{id}/assessment/: the credit score and its scorecard, the affordability worked out from the
 * analysed bank statements, and the credit analyst's recommendation. Each is null until it exists. Relationship
 * officers see only the applications they booked (403 otherwise).
 */
export async function fetchLoanAssessmentRequest(id: string): Promise<LoanAssessment> {
  const { data } = await adminAxios.get<LoanAssessmentResponse>(`/api/v1/loans/${id}/assessment/`)
  return loanAssessmentResponseSchema.parse(data).data
}

/** An application's assessment. A failed load shows on the tab itself, with a retry. */
export function useLoanAssessment(id: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_ASSESSMENT, id],
    queryFn: () => fetchLoanAssessmentRequest(id),
    staleTime: 60_000,
  })
}
