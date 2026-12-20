import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanFinalApprovalResponseSchema } from "@/features/api/schemas/loans/loans.schema"
import type {
  LoanDecisionRequest,
  LoanFinalApproval,
  LoanFinalApprovalResponse,
} from "@/features/api/types/loans/loans.types"
import { onLoanChanged } from "./on-loan-changed"

/**
 * POST /api/v1/loans/{id}/final-approval/: MCC (level 2 or 3) or BCC gives the final approval, with the caller's
 * security PIN. It moves to CREDIT_ADMIN and the credit admin team is emailed (credit_admin_general_mail) to disburse,
 * return or cancel it. 409 at MCC level 1 or another stage.
 */
export async function finalApproveLoanRequest({ id, input }: LoanDecisionRequest): Promise<LoanFinalApproval> {
  const { data } = await adminAxios.post<LoanFinalApprovalResponse>(`/api/v1/loans/${id}/final-approval/`, input)
  return loanFinalApprovalResponseSchema.parse(data).data
}

/** Gives an application its final approval. Failures go to the error modal. */
export function useFinalApproveLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: finalApproveLoanRequest,
    onSuccess: (loan) => {
      onLoanChanged(queryClient, loan)
      // The latest pending counter offer is now sent, and older pending ones cancelled.
      void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_COUNTER_OFFERS, loan.id] })
    },
  })
}
