import type { StepInfo } from "../new-application/step-rail"
import type { LoanApplicationField } from "./schema"

export const LOAN_STEPS = [
  { id: "loan", label: "Loan", hint: "Product, amount and tenor" },
  { id: "applicant", label: "Applicant", hint: "Account, identity and business" },
  { id: "parties", label: "Guarantors", hint: "Optional, up to four people" },
  { id: "collateral", label: "Collateral", hint: "Assets pledged against the loan" },
  { id: "files", label: "Documents", hint: "Supporting documents and statements" },
  { id: "review", label: "Review", hint: "Check everything, then submit" },
] as const satisfies readonly StepInfo[]

export const APPLICANT_STEP = 1
export const PARTIES_STEP = 2
export const COLLATERAL_STEP = 3
export const FILES_STEP = 4
export const REVIEW_STEP = LOAN_STEPS.length - 1

/** The fields checked before leaving each step. A list's or object's name checks everything in it. */
export const LOAN_STEP_FIELDS: LoanApplicationField[][] = [
  ["loan"],
  ["loan_applicant"],
  ["guarantors"],
  ["collaterals"],
  ["documents", "statements"],
  [],
]
