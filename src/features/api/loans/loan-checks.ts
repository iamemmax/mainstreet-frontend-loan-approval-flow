import { useQuery } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanCheckListSchema } from "@/features/api/schemas/loans/loan-review.schema"
import type { LoanCheck } from "@/features/api/types/loans/loan-review.types"
import { listLoanChecks } from "@/mocks/handlers/loan-review"
import { mockRequest } from "@/mocks/transport"

// Real backend: adminAxios.get(`/api/v1/loans/${id}/checks/`), parsed with loanCheckListSchema
/** The verification check results recorded for an application, oldest first. */
export function fetchLoanChecksRequest(id: string): Promise<LoanCheck[]> {
  return mockRequest(loanCheckListSchema, ({ store }) => listLoanChecks(store, id))
}

/** An application's check results. */
export function useLoanChecks(id: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_CHECKS, id],
    queryFn: () => fetchLoanChecksRequest(id),
    staleTime: 60_000,
  })
}
