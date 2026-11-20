import type { FieldErrors, UseFormReturn } from "react-hook-form"
import type { Loan } from "@/features/api/types/loans/loans.types"
import { formatNaira, nairaToKobo } from "@/lib/format/money"
import type { useChosenProduct } from "./loan-step"
import type { LoanApplicationFormValues } from "./schema"
import { LOAN_STEP_FIELDS, REVIEW_STEP } from "./steps"

/** The first step holding one of these errors, so submitting can take the officer back to it. */
export function firstStepWithError(errors: FieldErrors<LoanApplicationFormValues>): number {
  const index = LOAN_STEP_FIELDS.findIndex((fields) => fields.some((field) => field.split(".")[0] in errors))
  return index === -1 ? REVIEW_STEP : index
}

/** The saved application's key facts for the success modal. */
export function submittedFacts(loan: Loan, applicantName: string) {
  return [
    { label: "Reference", value: <span className="font-mono">{loan.reference}</span> },
    { label: "Applicant", value: applicantName },
    { label: "Amount", value: formatNaira(nairaToKobo(Number(loan.amount))) },
    { label: "Product", value: loan.loan_product.name },
    { label: "Tenor", value: `${loan.tenor_months} months` },
    { label: "Rate", value: `${Number(loan.interest_rate).toFixed(2)}% a month` },
  ]
}

/** True when the amount and tenor sit within the chosen product's ranges; otherwise focuses the one that doesn't. */
export function loanFitsProduct(
  form: UseFormReturn<LoanApplicationFormValues>,
  product: ReturnType<typeof useChosenProduct>,
) {
  if (!product) return true
  const amountKobo = nairaToKobo(Number(form.getValues("loan.amount")))
  const tenor = Number(form.getValues("loan.tenor_months"))
  if (amountKobo < product.minAmount || amountKobo > product.maxAmount) {
    form.setFocus("loan.amount")
    return false
  }
  if (tenor < product.minTenorMonths || tenor > product.maxTenorMonths) {
    form.setFocus("loan.tenor_months")
    return false
  }
  return true
}
