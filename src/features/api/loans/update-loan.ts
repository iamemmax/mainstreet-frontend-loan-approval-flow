import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { loanDetailResponseSchema } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanDetailResponse, UpdateLoanInput } from "@/features/api/types/loans/loans.types"
import { onLoanChanged } from "./on-loan-changed"

/**
 * PUT /api/v1/loans/{id}/: replaces the application with the whole of it, shaped as on create. Records keep their
 * `id`; changing an identity number or a name clears that identity check. The API also lets each stage's role
 * edit it at their stage, but the app keeps editing to the relationship officer who booked it, at RELATIONSHIP_OFFICER.
 */
export async function updateLoanRequest({ id, input }: UpdateLoanInput): Promise<LoanDetail> {
  const { data } = await adminAxios.put<LoanDetailResponse>(`/api/v1/loans/${id}/`, input)
  return loanDetailResponseSchema.parse(data).data
}

/** Saves changes to a loan application. Failures, field errors included, go to the error modal. */
export function useUpdateLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateLoanRequest,
    onSuccess: (loan) => onLoanChanged(queryClient, loan),
  })
}
