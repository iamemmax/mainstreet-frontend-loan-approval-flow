import { useMutation, useQueryClient } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanAssessmentSchema, saveLoanAssessmentInputSchema } from "@/features/api/schemas/loans/loan-review.schema"
import type { LoanAssessment, SaveLoanAssessmentInput } from "@/features/api/types/loans/loan-review.types"
import { saveLoanAssessment } from "@/mocks/handlers/loan-review"
import { mockRequest } from "@/mocks/transport"

// Real backend: adminAxios.put(`/api/v1/loans/${loan_id}/assessment/`, { ...assessment, pin }), parsed with loanAssessmentSchema
/** Saves the credit analyst's assessment. Credit analysts only, while the application is at assessment, with a PIN. */
export function saveLoanAssessmentRequest(input: SaveLoanAssessmentInput): Promise<LoanAssessment> {
  const body = saveLoanAssessmentInputSchema.parse(input)
  return mockRequest(loanAssessmentSchema, ({ store, session }) => saveLoanAssessment(store, session, body), {
    permission: "assessment:edit",
  })
}

/** Saves an assessment. A wrong PIN shows in the PIN dialog; other failures go to the error modal. */
export function useSaveLoanAssessment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveLoanAssessmentRequest,
    onSuccess: (assessment, { loan_id }) => {
      queryClient.setQueryData([...QUERY_KEYS.FETCH_LOAN_ASSESSMENT, loan_id], assessment)
    },
  })
}
