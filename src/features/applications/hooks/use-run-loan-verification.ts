import { useQueryClient } from "@tanstack/react-query"
import { verifyBvnRequest } from "@/features/api/identities/verify-bvn"
import { verifyCacRequest } from "@/features/api/identities/verify-cac"
import { verifyDriversLicenseRequest } from "@/features/api/identities/verify-drivers-license"
import { verifyNinRequest } from "@/features/api/identities/verify-nin"
import { checkLoanIdentityRequest } from "@/features/api/loans/check-loan-identity"
import { onLoanChanged } from "@/features/api/loans/on-loan-changed"
import { runLoanChecksRequest } from "@/features/api/loans/run-loan-checks"
import { QUERY_KEYS } from "@/features/api/query-keys"
import type { LoanDetail, LoanIdentityCheck } from "@/features/api/types/loans/loans.types"
import { errorMessage, getApiErrorDetails } from "@/lib/api/errors"
import {
  numberFor,
  type IdentityCheckResult,
  type PendingCheck,
} from "../components/loan-detail/tabs/verification/identity-checks"
import { isSmeLoan } from "../components/loan-detail/tabs/verification/loan-checks"

/** Verifies the person's number with the identity service, which the application check needs first. */
function verifyWithService({ type, person }: PendingCheck, loan: LoanDetail) {
  const number = numberFor(type, person.record)
  if (type === "BVN") return verifyBvnRequest({ bvn_number: number })
  if (type === "NIN") return verifyNinRequest({ nin_number: number })
  // The CAC record is matched on the company's name, which is the business account's name.
  if (type === "CAC") return verifyCacRequest({ rc_number: number, company_name: loan.loan_applicant.account_name })
  return verifyDriversLicenseRequest({
    license_number: number,
    first_name: person.record.first_name,
    last_name: person.record.last_name,
  })
}

/** The API's message without the field it names first. */
function plainMessage(error: unknown) {
  return errorMessage(error).replace(/^[a-z_]+: /, "")
}

/** The application with one person's check results replaced by what the API just returned. */
function withPersonChecks(loan: LoanDetail, { person }: LoanIdentityCheck): LoanDetail {
  const flags = {
    bvn_verified: person.bvn_verified,
    nin_verified: person.nin_verified,
    cac_verified: person.cac_verified,
    drivers_license_verified: person.drivers_license_verified,
  }
  const update = <T extends { id: string }>(record: T): T =>
    record.id === person.id ? { ...record, ...flags } : record
  return {
    ...loan,
    loan_applicant: update(loan.loan_applicant),
    next_of_kin: update(loan.next_of_kin),
    guarantors: loan.guarantors.map(update),
  }
}

/**
 * Runs an application's outstanding verification: first the checks the stand-in runs (it also confirms the PIN),
 * then each identity check with the API, for everyone on the application, verifying the number with the identity
 * service before checking it on the application. A number the service can't verify is recorded as a failed check;
 * any other error stops the run.
 */
export function useRunLoanVerification(loan: LoanDetail) {
  const queryClient = useQueryClient()
  const resultsKey = [...QUERY_KEYS.FETCH_LOAN_IDENTITY_RESULTS, loan.id]
  const loanKey = [...QUERY_KEYS.FETCH_LOAN, loan.id]

  /** Keeps a result for the check cards, newest last. */
  const record = (result: IdentityCheckResult) => {
    queryClient.setQueryData<IdentityCheckResult[]>(resultsKey, (previous = []) => [...previous, result])
  }

  /** Runs one person's identity check; a number the service can't verify counts as a failed check. */
  const checkIdentity = async (check: PendingCheck) => {
    const personId = check.person.record.id
    try {
      await verifyWithService(check, loan)
    } catch (error) {
      // 400: the service couldn't verify the number. Anything else (e.g. 503) stops the run.
      if (getApiErrorDetails(error).status !== 400) throw error
      record({ personId, type: check.type, passed: false, message: plainMessage(error), at: new Date().toISOString() })
      return
    }
    const result = await checkLoanIdentityRequest({
      id: loan.id,
      type: check.type,
      personId,
      number: numberFor(check.type, check.person.record),
    })
    record({
      personId,
      type: check.type,
      passed: result.passed,
      message: result.message,
      at: result.identity.verified_at,
    })
    queryClient.setQueryData<LoanDetail>(loanKey, (current) => (current ? withPersonChecks(current, result) : current))
  }

  /**
   * `standInKinds` limits the stand-in's checks to those kinds (empty runs none, but still confirms the PIN); left
   * out, it runs every outstanding one.
   */
  return async (pin: string, identityChecks: PendingCheck[], standInKinds?: string[]) => {
    const recorded = await runLoanChecksRequest({
      loan_id: loan.id,
      stage: loan.stage,
      status: loan.status,
      segment: isSmeLoan(loan) ? "sme" : "retail",
      pin,
      kinds: standInKinds,
    })
    queryClient.setQueryData([...QUERY_KEYS.FETCH_LOAN_CHECKS, loan.id], recorded)
    // The bureau checks pull the credit report.
    void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_CREDIT_REPORT, loan.id] })
    for (const check of identityChecks) await checkIdentity(check)
    const latest = queryClient.getQueryData<LoanDetail>(loanKey)
    if (latest) onLoanChanged(queryClient, latest)
  }
}
