import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { loanDetailResponseSchema } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDecisionRequest, LoanDetail, LoanDetailResponse } from "@/features/api/types/loans/loans.types"
import { onLoanChanged } from "./on-loan-changed"

/**
 * POST /api/v1/loans/{id}/mcc-recommendation/: at MCC, a member of its current level recommends it to the next level
 * (1 → 2, 2 → 3), with an optional note and the caller's security PIN. 409 at level 3 or away from MCC; 400 for a
 * wrong PIN, 403 when no PIN is set or it's locked.
 */
export async function recommendLoanRequest({ id, input }: LoanDecisionRequest): Promise<LoanDetail> {
  const { data } = await adminAxios.post<LoanDetailResponse>(`/api/v1/loans/${id}/mcc-recommendation/`, input)
  return loanDetailResponseSchema.parse(data).data
}

/** Recommends an application to the next MCC level. Failures go to the error modal. */
export function useRecommendLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: recommendLoanRequest,
    onSuccess: (loan) => onLoanChanged(queryClient, loan),
  })
}
