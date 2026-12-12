import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanProductResponseSchema } from "@/features/api/schemas/loan-products/loan-products.schema"
import type { LoanProduct, LoanProductResponse } from "@/features/api/types/loan-products/loan-products.types"

/** GET /api/v1/loan-products/{id}/ */
export async function fetchLoanProductRequest(id: string): Promise<LoanProduct> {
  const { data } = await adminAxios.get<LoanProductResponse>(`/api/v1/loan-products/${id}/`)
  return loanProductResponseSchema.parse(data).data
}

/** One loan product. */
export function useLoanProduct(id: string, { enabled = true } = {}) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_PRODUCT, id],
    queryFn: () => fetchLoanProductRequest(id),
    staleTime: 2 * 60_000,
    enabled,
  })
}
