import { useQuery } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanAssessmentSchema } from "@/features/api/schemas/loans/loan-review.schema"
import type { LoanAssessment } from "@/features/api/types/loans/loan-review.types"
import { getLoanAssessment } from "@/mocks/handlers/loan-review"
import { mockRequest } from "@/mocks/transport"

// Real backend: adminAxios.get(`/api/v1/loans/${id}/assessment/`), parsed with loanAssessmentSchema
/** The credit analyst's saved assessment of an application; null until saved. */
export function fetchLoanAssessmentRequest(id: string): Promise<LoanAssessment> {
  return mockRequest(loanAssessmentSchema, ({ store }) => getLoanAssessment(store, id))
}

/** An application's credit assessment. */
export function useLoanAssessment(id: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_ASSESSMENT, id],
    queryFn: () => fetchLoanAssessmentRequest(id),
    staleTime: 60_000,
  })
}
