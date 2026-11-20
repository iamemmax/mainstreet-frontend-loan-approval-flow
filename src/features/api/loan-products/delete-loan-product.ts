import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnProductChanged } from "@/features/api/loan-products/on-product-changed"
import type { LoanProductDeleteResponse } from "@/features/api/types/loan-products/loan-products.types"

/** DELETE /api/v1/loan-products/{id}/: a soft delete; it disappears everywhere but its history is kept. */
export async function deleteLoanProductRequest(id: string): Promise<void> {
  await adminAxios.delete<LoanProductDeleteResponse>(`/api/v1/loan-products/${id}/`)
}

/** Deletes a loan product. The confirm dialog shows a failure itself. */
export function useDeleteLoanProduct() {
  const onChanged = useOnProductChanged()
  return useMutation({
    mutationFn: deleteLoanProductRequest,
    meta: { handlesOwnErrors: true },
    onSuccess: onChanged,
  })
}
