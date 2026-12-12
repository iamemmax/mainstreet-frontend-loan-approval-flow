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

/**
 * Where an application's verification stands: the applicant's check results and tally, every identity check still to
 * run for everyone on it, and whether verification is done (every required check run and passed, the guarantors' BVN
 * and NIN included where given), which lets the branch manager or team lead send it on.
 */
export function useLoanVerification(loan: LoanDetail) {
  const identityResults = useLoanIdentityResults(loan.id)
  const required = requiredLoanChecks(loan)
  const results = loanCheckResults(loan, identityResults)
  const tally = tallyChecks(required, results)
  const identityToRun = pendingIdentityChecks(loan, identityResults, isSmeLoan(loan))
  const requiredIdentityToRun = identityToRun.filter((check) => isRequiredCheck(check.type)).length
  const othersFailed = failedOtherPeople(loan, identityResults)
  const runnable = identityToRun.length
  const isComplete = requiredIdentityToRun === 0 && tally.failed === 0 && othersFailed === 0
  return { required, results, tally, runnable, identityToRun, othersFailed, identityResults, isComplete }
}
