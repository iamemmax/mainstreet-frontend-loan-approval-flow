import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnProductChanged } from "@/features/api/loan-products/on-product-changed"
import { loanProductResponseSchema } from "@/features/api/schemas/loan-products/loan-products.schema"
import type {
  LoanProduct,
  LoanProductResponse,
  PatchLoanProductInput,
} from "@/features/api/types/loan-products/loan-products.types"

/** PATCH /api/v1/loan-products/{id}/: only the fields sent, e.g. `{ is_active: false }`. */
export async function patchLoanProductRequest({ id, patch }: PatchLoanProductInput): Promise<LoanProduct> {
  const { data } = await adminAxios.patch<LoanProductResponse>(`/api/v1/loan-products/${id}/`, patch)
  return loanProductResponseSchema.parse(data).data
}

/** Changes some fields of a loan product, e.g. switching it on or off. Failures go to the error modal. */
export function usePatchLoanProduct() {
  const onChanged = useOnProductChanged()
  return useMutation({
    mutationFn: patchLoanProductRequest,
    onSuccess: onChanged,
  })
}
