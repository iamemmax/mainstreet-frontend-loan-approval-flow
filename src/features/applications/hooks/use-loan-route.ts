import { useSystemConstants } from "@/features/api/constants/system-constants"
import { useLoanProduct } from "@/features/api/loan-products/get-loan-product"
import type { LoanProductCategory } from "@/features/api/types/loan-products/loan-products.types"
import type { LoanDetail, LoanStage } from "@/features/api/types/loans/loans.types"
import { categoryFromStages, earlierStages, nextStage, previousStage, skipsCreditAnalyst } from "../utils/loan-route"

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
 * don't (it has only been with the relationship officer, the analyst or MCC), its loan product is asked. At head retail
 * the system constants say whether it skips the credit analyst.
 */
export function useLoanRoute(loan: LoanDetail): LoanRoute {
  const fromStages = categoryFromStages(loan)
  const { data: product } = useLoanProduct(loan.loan_product.id, { enabled: fromStages === null })
  const atHeadRetail = loan.stage === "HEAD_RETAIL"
  const { data: constants } = useSystemConstants({ enabled: atHeadRetail })
  const category = fromStages ?? product?.category ?? null
  const earlier = returnableStages(loan, category)
  const skipsAnalyst = atHeadRetail && skipsCreditAnalyst(loan.amount, constants?.head_retail_loan_assessment_amount)
  return {
    category,
    next: skipsAnalyst ? "MCC" : nextStage(loan.stage, category),
    previous: loan.stage === "CREDIT_ADMIN" ? (earlier[0] ?? null) : previousStage(loan.stage, category),
    earlier,
  }
}

/**
 * The stages it can go back to. From the credit admin, only up to the stage that gave the final approval: an MCC
 * approval never went through BCC, so it can't be returned there.
 */
function returnableStages(loan: LoanDetail, category: LoanRoute["category"]): LoanStage[] {
  const earlier = earlierStages(loan.stage, category)
  if (loan.stage !== "CREDIT_ADMIN" || loan.final_approval_stage !== "MCC") return earlier
  return earlier.filter((stage) => stage !== "BCC")
}
