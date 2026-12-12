import { useLoanProduct } from "@/features/api/loan-products/get-loan-product"
import type { LoanProductCategory } from "@/features/api/types/loan-products/loan-products.types"
import type { LoanDetail, LoanStage } from "@/features/api/types/loans/loans.types"
import { categoryFromStages, earlierStages, nextStage, previousStage } from "../utils/loan-route"

export interface LoanRoute {
  /** Retail or SME; null while it's still being worked out. */
  category: LoanProductCategory | null
  /** Where "Send on" takes it; null at MCC, or while the category is loading. */
  next: LoanStage | null
  /** Where "Return" takes it by default; null at the relationship officer, or while the category is loading. */
  previous: LoanStage | null
  /** Every stage it can be returned to, nearest first; empty at the first stage or while the category is loading. */
  earlier: LoanStage[]
}

/**
 * Where the application goes next and back to. The stages it has been through usually tell its category; when they
 * don't (it has only been with the relationship officer, the analyst or MCC), its loan product is asked.
 */
export function useLoanRoute(loan: LoanDetail): LoanRoute {
  const fromStages = categoryFromStages(loan)
  const { data: product } = useLoanProduct(loan.loan_product.id, { enabled: fromStages === null })
  const category = fromStages ?? product?.category ?? null
  return {
    category,
    next: nextStage(loan.stage, category),
    previous: previousStage(loan.stage, category),
    earlier: earlierStages(loan.stage, category),
  }
}
