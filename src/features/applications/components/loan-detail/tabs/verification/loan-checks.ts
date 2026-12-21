import type { LoanDetail, Statement } from "@/features/api/types/loans/loans.types"
import { formatNaira, formatPercent, koboToNaira, nairaToKobo } from "@/lib/format/money"
import type { VerificationResult } from "../../../../types"
import { flatRepayment } from "../../../loans/repayment"
import { identityChecksFor, numberFor, personCheck, type IdentityCheckResult } from "./identity-checks"

export type CheckKind = VerificationResult["kind"]

/** True for an SME application: its product code starts with the SME category, e.g. SME-WCL. */
export function isSmeLoan(loan: LoanDetail) {
  return loan.loan_product.code.startsWith("SME")
}

/**
 * Checks shown but not required: the ID may be a passport or voter's card, and only a driver's licence can be checked.
 * They never count towards the summary or hold the application back.
 */
export const OPTIONAL_LOAN_CHECKS: readonly CheckKind[] = ["drivers_license"]

/** Every check an application must clear in verification, all of them run by the API: CAC only for SME. */
export function requiredLoanChecks(loan: LoanDetail): CheckKind[] {
  return isSmeLoan(loan) ? ["bvn", "nin", "cac", "bank_statement"] : ["bvn", "nin", "bank_statement"]
}

/** "Read 1 May – 31 Oct 2026: average monthly credits ₦500,000; the repayment is 60.5% of that." */
function readSummary(statement: Statement, loan: LoanDetail) {
  const credits = Number(statement.average_monthly_credits ?? 0)
  const parts = [`Average monthly credits ${formatNaira(nairaToKobo(credits))}`]
  if (credits > 0) {
    const { monthly } = flatRepayment(loan.amount, loan.tenor_months, loan.interest_rate)
    parts.push(`the monthly repayment is ${formatPercent(koboToNaira(monthly) / credits)} of that`)
  }
  return `${parts.join("; ")}.`
}

/**
 * The statement analysis as a check result: passed once any statement is read (COMPLETED), from the latest one read,
 * even if another couldn't be; failed only when none was read and one failed. Null while statements are still being
 * read, or when none is attached.
 */
function statementResult(loan: LoanDetail): VerificationResult | null {
  const latestRead = loan.statements.filter((statement) => statement.status === "COMPLETED").at(-1)
  if (latestRead) {
    return {
      kind: "bank_statement",
      status: "passed",
      detail: readSummary(latestRead, loan),
      provider: "Statement analysis",
      at: latestRead.processed_at ?? loan.updated_at,
    }
  }
  const failed = loan.statements.find((statement) => statement.status === "FAILED")
  if (!failed) return null
  return {
    kind: "bank_statement",
    status: "failed",
    detail: failed.failure_reason || `${failed.file.file_name} couldn't be read.`,
    provider: "Statement analysis",
    at: failed.processed_at ?? loan.updated_at,
  }
}

/**
 * Every result for this application's checks: the identity checks from the API, and the statement check from the
 * API's own reading. Checks without a result are left out, so they show "Not run".
 */
export function loanCheckResults(
  loan: LoanDetail,
  identity: IdentityCheckResult[] = [],
): Map<CheckKind, VerificationResult> {
  const results = new Map<CheckKind, VerificationResult>()
  for (const type of identityChecksFor(isSmeLoan(loan))) {
    const result = personCheck(type, loan.loan_applicant, identity, loan.updated_at)
    if (result) results.set(result.kind, result)
  }
  const statement = statementResult(loan)
  if (statement) results.set(statement.kind, statement)
  return results
}

/** Why a check hasn't run, where the application explains it; empty when there's nothing more to say. */
export function pendingNote(kind: CheckKind, loan: LoanDetail): string {
  if (kind === "cac" && !numberFor("CAC", loan.loan_applicant))
    return "No RC number is on the application, so there's nothing to check."
  if (kind === "drivers_license") return "Runs with the other checks; it passes only if the ID is a driver's licence."
  if (kind !== "bank_statement") return ""
  if (loan.statements.length === 0) return "No statement of account is attached."
  return "The statement is still being read."
}
