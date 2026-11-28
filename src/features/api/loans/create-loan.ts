import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanResponseSchema } from "@/features/api/schemas/loans/loans.schema"
import type { Loan, LoanApplicationInput, LoanResponse } from "@/features/api/types/loans/loans.types"

/** POST /api/v1/loans/: books an application with all its records; it starts at APPLICATION, ACTIVE. */
export async function createLoanRequest(input: LoanApplicationInput): Promise<Loan> {
  const { data } = await adminAxios.post<LoanResponse>("/api/v1/loans/", input)
  return loanResponseSchema.parse(data).data
}

/** Books a loan application. Failures, field errors included, go to the error modal. */
export function useCreateLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createLoanRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_LOANS })
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_ACTIVITY_LOGS })
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DASHBOARD })
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.REPORTS })
    },
  })
}
