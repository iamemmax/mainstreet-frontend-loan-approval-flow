import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { loanDetailResponseSchema } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDecisionRequest, LoanDetail, LoanDetailResponse } from "@/features/api/types/loans/loans.types"
import { onLoanChanged } from "./on-loan-changed"

/**
 * POST /api/v1/loans/{id}/disburse/: at CREDIT_ADMIN (after the final approval), the credit admin holding it pays it
 * out with their security PIN. Its status becomes DISBURSED (the stage stays CREDIT_ADMIN) and it never changes again.
 * 409 at any other stage.
 */
export async function disburseLoanRequest({ id, input }: LoanDecisionRequest): Promise<LoanDetail> {
  const { data } = await adminAxios.post<LoanDetailResponse>(`/api/v1/loans/${id}/disburse/`, input)
  return loanDetailResponseSchema.parse(data).data
}

/** Disburses an application. Failures go to the error modal. */
export function useDisburseLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: disburseLoanRequest,
    onSuccess: (loan) => onLoanChanged(queryClient, loan),
  })
}
