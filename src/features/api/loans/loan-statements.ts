import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanStatementsResponseSchema } from "@/features/api/schemas/loans/loan-statements.schema"
import type { LoanStatements, LoanStatementsResponse } from "@/features/api/types/loans/loan-statements.types"

/** How often to look again while a statement is still being read. */
const ANALYSING_POLL_MS = 5_000

/**
 * GET /api/v1/loans/{id}/statements/: the application's active statements, oldest first, each with what reading it
 * found. Reading runs in the background (PENDING, PROCESSING, then COMPLETED or FAILED); `analysing` is true until
 * every statement is done, then the bank turnover is rebuilt from them.
 */
export async function fetchLoanStatementsRequest(id: string): Promise<LoanStatements> {
  const { data } = await adminAxios.get<LoanStatementsResponse>(`/api/v1/loans/${id}/statements/`)
  return loanStatementsResponseSchema.parse(data).data
}

/** An application's statements, checked again every few seconds while any is still being read. */
export function useLoanStatements(id: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_STATEMENTS, id],
    queryFn: () => fetchLoanStatementsRequest(id),
    staleTime: 30_000,
    refetchInterval: (query) => (query.state.data?.analysing ? ANALYSING_POLL_MS : false),
  })
}
