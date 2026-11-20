import { useLoanChecks } from "@/features/api/loans/loan-checks"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { tallyChecks } from "../components/loan-detail/tabs/verification/check-summary"
import {
  failedOtherPeople,
  isRequiredCheck,
  pendingIdentityChecks,
} from "../components/loan-detail/tabs/verification/identity-checks"
import {
  isSmeLoan,
  loanCheckResults,
  requiredLoanChecks,
} from "../components/loan-detail/tabs/verification/loan-checks"
import { useLoanIdentityResults } from "./use-loan-identity-results"

/** Checks the stand-in runs, by kind; the identity and statement checks come from the API. */
const STAND_IN_EXCLUDED = new Set(["bvn", "nin", "cac", "drivers_license", "bank_statement"])

/**
 * Where an application's verification stands: the applicant's check results and tally, every identity check still to
 * run for everyone on it, and whether verification is done (every required check run and passed, the next of kin's and
 * guarantors' BVN and NIN included), which lets the credit manager send it on.
 */
export function useLoanVerification(loan: LoanDetail) {
  const { data: recorded, isPending } = useLoanChecks(loan.id)
  const identityResults = useLoanIdentityResults(loan.id)
  const required = requiredLoanChecks(loan)
  const results = loanCheckResults(loan, recorded, identityResults)
  const tally = tallyChecks(required, results)
  const identityToRun = pendingIdentityChecks(loan, identityResults, isSmeLoan(loan))
  const requiredIdentityToRun = identityToRun.filter((check) => isRequiredCheck(check.type)).length
  const standInToRun = required.filter((kind) => !STAND_IN_EXCLUDED.has(kind) && !results.has(kind)).length
  const othersFailed = failedOtherPeople(loan, identityResults)
  const runnable = identityToRun.length + standInToRun
  const isComplete =
    !isPending && requiredIdentityToRun + standInToRun === 0 && tally.failed === 0 && othersFailed === 0
  return { required, results, tally, runnable, identityToRun, othersFailed, identityResults, isComplete }
}
