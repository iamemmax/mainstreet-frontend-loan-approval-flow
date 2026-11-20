import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanDetailResponseSchema } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanDetailResponse } from "@/features/api/types/loans/loans.types"

/**
 * GET /api/v1/loans/{id}/: one application with all its records and stage history; identity numbers masked.
 * Relationship officers see only the applications they booked (403 otherwise); every other role sees all.
 */
export async function fetchLoanRequest(id: string): Promise<LoanDetail> {
  const { data } = await adminAxios.get<LoanDetailResponse>(`/api/v1/loans/${id}/`)
  return loanDetailResponseSchema.parse(data).data
}

/**
 * The loan application the page has already loaded, if any, without asking the API. For the breadcrumb, which
 * shows the reference and must not request applications the user can't see.
 */
export function useLoadedLoan(id: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN, id],
    queryFn: () => fetchLoanRequest(id),
    enabled: false,
  })
}

/** One loan application. A first load that fails shows on the page itself, e.g. "not found". */
export function useLoan(id: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN, id],
    queryFn: () => fetchLoanRequest(id),
    staleTime: 60_000,
    // The list's quick-look sheet asks before a row is picked.
    enabled: Boolean(id),
  })
}
