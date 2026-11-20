import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanProductPageResponseSchema } from "@/features/api/schemas/loan-products/loan-products.schema"
import { cleanParams, REPEAT_LISTS } from "@/features/api/shared/params"
import type {
  LoanProductListParams,
  LoanProductPage,
  LoanProductPageResponse,
} from "@/features/api/types/loan-products/loan-products.types"

/** GET /api/v1/loan-products/: live products, newest first. Inactive ones are included unless filtered. */
export async function fetchLoanProductsRequest(params: LoanProductListParams): Promise<LoanProductPage> {
  const { data } = await adminAxios.get<LoanProductPageResponse>("/api/v1/loan-products/", {
    params: cleanParams(params),
    paramsSerializer: REPEAT_LISTS,
  })
  return loanProductPageResponseSchema.parse(data).data
}

/** One page of loan products. Keeps the last page on screen while the next loads. */
export function useLoanProducts(params: LoanProductListParams) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_PRODUCTS, params],
    queryFn: () => fetchLoanProductsRequest(params),
    staleTime: 2 * 60_000,
    placeholderData: keepPreviousData,
  })
}
