import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { loanDetailResponseSchema } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanDetailResponse, ReturnLoanInput } from "@/features/api/types/loans/loans.types"
import { onLoanChanged } from "./on-loan-changed"

/**
 * POST /api/v1/loans/{id}/return/: sends the application back a stage (VERIFICATION → APPLICATION) with what to
 * fix. Only the role of the current stage may (403 otherwise); 409 when the stage can't be returned.
 */
export async function returnLoanRequest({ id, input }: ReturnLoanInput): Promise<LoanDetail> {
  const { data } = await adminAxios.post<LoanDetailResponse>(`/api/v1/loans/${id}/return/`, input)
  return loanDetailResponseSchema.parse(data).data
}

/** Returns a loan application to the stage before. Failures go to the error modal. */
export function useReturnLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: returnLoanRequest,
    onSuccess: (loan) => onLoanChanged(queryClient, loan),
  })
}
