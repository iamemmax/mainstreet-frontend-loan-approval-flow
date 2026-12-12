import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { loanDetailResponseSchema } from "@/features/api/schemas/loans/loans.schema"
import type { AdvanceLoanInput, LoanDetail, LoanDetailResponse } from "@/features/api/types/loans/loans.types"
import { onLoanChanged } from "./on-loan-changed"

/**
 * POST /api/v1/loans/{id}/advance/: moves the application to its next stage (APPLICATION → VERIFICATION), with an
 * optional note, confirmed with the caller's security PIN. Only the role of the current stage may (403 otherwise);
 * 400 for a wrong PIN, 403 when no PIN is set or it's locked, 409 when there's no next stage yet.
 */
export async function advanceLoanRequest({ id, input }: AdvanceLoanInput): Promise<LoanDetail> {
  const { data } = await adminAxios.post<LoanDetailResponse>(`/api/v1/loans/${id}/advance/`, input)
  return loanDetailResponseSchema.parse(data).data
}

/** Moves a loan application to its next stage. Failures go to the error modal. */
export function useAdvanceLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: advanceLoanRequest,
    onSuccess: (loan) => onLoanChanged(queryClient, loan),
  })
}
