import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnProductChanged } from "@/features/api/loan-products/on-product-changed"
import { loanProductResponseSchema } from "@/features/api/schemas/loan-products/loan-products.schema"
import type {
  LoanProduct,
  LoanProductInput,
  LoanProductResponse,
} from "@/features/api/types/loan-products/loan-products.types"

/** POST /api/v1/loan-products/: the server generates the code. System administrators only. */
export async function createLoanProductRequest(input: LoanProductInput): Promise<LoanProduct> {
  const { data } = await adminAxios.post<LoanProductResponse>("/api/v1/loan-products/", input)
  return loanProductResponseSchema.parse(data).data
}

/** Creates a loan product. Failures, e.g. a duplicate name, go to the error modal. */
export function useCreateLoanProduct() {
  const onChanged = useOnProductChanged()
  return useMutation({
    mutationFn: createLoanProductRequest,
    onSuccess: onChanged,
  })
}
