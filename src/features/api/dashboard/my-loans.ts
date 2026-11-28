import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { myLoansResponseSchema } from "@/features/api/schemas/dashboard/dashboard.schema"
import { cleanParams, REPEAT_LISTS } from "@/features/api/shared/params"
import type { MyLoansPage, MyLoansParams, MyLoansResponse } from "@/features/api/types/dashboard/dashboard.types"

/**
 * GET /api/v1/dashboard/my-loans/: the applications the caller is involved in, newest first: ones they booked, ones
 * they acted on, and ones waiting at their stage. Takes the loan list's filters plus `involvement`.
 */
export async function fetchMyLoansRequest(params: MyLoansParams): Promise<MyLoansPage> {
  const { data } = await adminAxios.get<MyLoansResponse>("/api/v1/dashboard/my-loans/", {
    params: cleanParams(params),
    paramsSerializer: REPEAT_LISTS,
  })
  return myLoansResponseSchema.parse(data).data
}

/** One page of the signed-in person's applications. Keeps the last page on screen while the next loads. */
export function useMyLoans(params: MyLoansParams) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_DASHBOARD_MY_LOANS, params],
    queryFn: () => fetchMyLoansRequest(params),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  })
}
