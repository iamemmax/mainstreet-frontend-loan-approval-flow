import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnProductChanged } from "@/features/api/loan-products/on-product-changed"
import { loanProductResponseSchema } from "@/features/api/schemas/loan-products/loan-products.schema"
import type {
  LoanProduct,
  LoanProductResponse,
  UpdateLoanProductInput,
} from "@/features/api/types/loan-products/loan-products.types"

/** PUT /api/v1/loan-products/{id}/: replaces every editable field. System administrators only. */
export async function updateLoanProductRequest({ id, input }: UpdateLoanProductInput): Promise<LoanProduct> {
  const { data } = await adminAxios.put<LoanProductResponse>(`/api/v1/loan-products/${id}/`, input)
  return loanProductResponseSchema.parse(data).data
}

/** Saves every field of a loan product. Failures, field errors included, go to the error modal. */
export function useUpdateLoanProduct() {
  const onChanged = useOnProductChanged()
  return useMutation({
    mutationFn: updateLoanProductRequest,
    onSuccess: onChanged,
  })
}
