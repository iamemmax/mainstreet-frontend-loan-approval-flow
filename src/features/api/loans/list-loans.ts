import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanPageResponseSchema } from "@/features/api/schemas/loans/loans.schema"
import { cleanParams, REPEAT_LISTS } from "@/features/api/shared/params"
import type { LoanListParams, LoanPage, LoanPageResponse } from "@/features/api/types/loans/loans.types"

/**
 * GET /api/v1/loans/: applications at every stage, newest first. Relationship officers get only the ones they booked;
 * every other role gets all of them.
 */
export async function fetchLoansRequest(params: LoanListParams): Promise<LoanPage> {
  const { data } = await adminAxios.get<LoanPageResponse>("/api/v1/loans/", {
    params: cleanParams(params),
    paramsSerializer: REPEAT_LISTS,
  })
  return loanPageResponseSchema.parse(data).data
}

/** One page of loan applications. Keeps the last page on screen while the next loads. */
export function useLoans(params: LoanListParams) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOANS, params],
    queryFn: () => fetchLoansRequest(params),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  })
}
