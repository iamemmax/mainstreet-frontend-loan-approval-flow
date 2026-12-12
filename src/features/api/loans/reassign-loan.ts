import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { loanDetailResponseSchema } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanDetailResponse, ReassignLoanInput } from "@/features/api/types/loans/loans.types"
import { onLoanChanged } from "./on-loan-changed"

/**
 * POST /api/v1/loans/{id}/reassign/: gives an application at the RELATIONSHIP_OFFICER or CREDIT_ANALYST stage to
 * another active user with that stage's role (a relationship officer of its branch, or any credit analyst), e.g. while
 * the one holding it is away. Branch managers and branch supervisors only. 409 at any other stage or once cancelled;
 * 400 for someone who can't take it.
 */
export async function reassignLoanRequest({ id, input }: ReassignLoanInput): Promise<LoanDetail> {
  const { data } = await adminAxios.post<LoanDetailResponse>(`/api/v1/loans/${id}/reassign/`, input)
  return loanDetailResponseSchema.parse(data).data
}

/** Reassigns a loan application. Failures go to the error modal. */
export function useReassignLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: reassignLoanRequest,
    onSuccess: (loan) => onLoanChanged(queryClient, loan),
  })
}
