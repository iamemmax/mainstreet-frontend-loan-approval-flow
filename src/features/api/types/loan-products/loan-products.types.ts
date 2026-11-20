import type { z } from "zod"
import type {
  loanProductCategorySchema,
  loanProductDeleteResponseSchema,
  loanProductInputSchema,
  loanProductListParamsSchema,
  loanProductPageResponseSchema,
  loanProductPageSchema,
  loanProductResponseSchema,
  loanProductPatchSchema,
  loanProductSchema,
} from "../../schemas/loan-products/loan-products.schema"

export type LoanProductCategory = z.infer<typeof loanProductCategorySchema>
export type LoanProduct = z.infer<typeof loanProductSchema>
export type LoanProductListParams = z.infer<typeof loanProductListParamsSchema>
export type LoanProductInput = z.infer<typeof loanProductInputSchema>
export type LoanProductPatch = z.infer<typeof loanProductPatchSchema>
export type LoanProductPage = z.infer<typeof loanProductPageSchema>

export type LoanProductResponse = z.infer<typeof loanProductResponseSchema>
export type LoanProductPageResponse = z.infer<typeof loanProductPageResponseSchema>
export type LoanProductDeleteResponse = z.infer<typeof loanProductDeleteResponseSchema>

/** What PUT /loan-products/{id}/ takes: which product, and every editable field. */
export interface UpdateLoanProductInput {
  id: string
  input: LoanProductInput
}

/** What PATCH /loan-products/{id}/ takes: which product, and the fields to change. */
export interface PatchLoanProductInput {
  id: string
  patch: LoanProductPatch
}
