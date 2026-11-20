import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { loanDetailResponseSchema } from "@/features/api/schemas/loans/loans.schema"
import type { CancelLoanInput, LoanDetail, LoanDetailResponse } from "@/features/api/types/loans/loans.types"
import { onLoanChanged } from "./on-loan-changed"

/**
 * POST /api/v1/loans/{id}/cancel/: an application becomes CANCELLED at whatever stage it is, with who, when and why.
 * It can't change after that (409). Only the role of the current stage may (403 otherwise).
 */
export async function cancelLoanRequest({ id, input }: CancelLoanInput): Promise<LoanDetail> {
  const { data } = await adminAxios.post<LoanDetailResponse>(`/api/v1/loans/${id}/cancel/`, input)
  return loanDetailResponseSchema.parse(data).data
}

/** Cancels a loan application. Failures go to the error modal. */
export function useCancelLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelLoanRequest,
    onSuccess: (loan) => onLoanChanged(queryClient, loan),
  })
}
