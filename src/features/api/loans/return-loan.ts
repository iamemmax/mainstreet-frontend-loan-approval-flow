import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { loanDetailResponseSchema } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanDetailResponse, ReturnLoanInput } from "@/features/api/types/loans/loans.types"
import { onLoanChanged } from "./on-loan-changed"

/**
 * POST /api/v1/loans/{id}/return/: sends the application back to any earlier stage of its flow (`stage`) with what to
 * fix, confirmed with the caller's security PIN. Only the role of the current stage may (403 otherwise, or when no PIN
 * is set or it's locked); 400 for a wrong PIN or a stage that isn't earlier in its flow, 409 at the first stage.
 */
export async function returnLoanRequest({ id, input }: ReturnLoanInput): Promise<LoanDetail> {
  const { data } = await adminAxios.post<LoanDetailResponse>(`/api/v1/loans/${id}/return/`, input)
  return loanDetailResponseSchema.parse(data).data
}

/** Returns a loan application to an earlier stage. Failures go to the error modal. */
export function useReturnLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: returnLoanRequest,
    onSuccess: (loan) => onLoanChanged(queryClient, loan),
  })
}
