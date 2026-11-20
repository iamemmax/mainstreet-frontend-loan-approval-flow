import type { LoanCheck } from "@/features/api/types/loans/loan-review.types"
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

/** Every check an application must clear in verification, as on the workflow page: CAC for SME, employer for Retail. */
export function requiredLoanChecks(loan: LoanDetail): CheckKind[] {
  return [
    "bvn",
    "nin",
    "phone",
    isSmeLoan(loan) ? "cac" : "employer",
    "bank_statement",
    "bureau_crc",
    "bureau_firstcentral",
    "bureau_creditregistry",
    "pep_sanctions",
    "blacklist",
  ]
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
 * The statement analysis as a check result: failed when any statement couldn't be read, passed once the latest one
 * is read. Null while statements are still being read, or when none is attached.
 */
function statementResult(loan: LoanDetail): VerificationResult | null {
  const failed = loan.statements.find((statement) => statement.status === "FAILED")
  if (failed) {
    return {
      kind: "bank_statement",
      status: "failed",
      detail: failed.failure_reason || `${failed.file.file_name} couldn't be read.`,
      provider: "Statement analysis",
      at: failed.processed_at ?? loan.updated_at,
    }
  }
  const read = loan.statements.filter((statement) => statement.status === "COMPLETED")
  const latest = read.at(-1)
  if (!latest || read.length < loan.statements.length) return null
  return {
    kind: "bank_statement",
    status: "passed",
    detail: readSummary(latest, loan),
    provider: "Statement analysis",
    at: latest.processed_at ?? loan.updated_at,
  }
}

/**
 * Every result for this application's checks: the identity checks from the API, those recorded when the other checks
 * ran, and the statement check from the API's own reading. Checks without a result are left out, so they show "Not
 * run".
 */
export function loanCheckResults(
  loan: LoanDetail,
  recorded: LoanCheck[] = [],
  identity: IdentityCheckResult[] = [],
): Map<CheckKind, VerificationResult> {
  const results = new Map<CheckKind, VerificationResult>()
  for (const check of recorded) results.set(check.kind, check)
  for (const type of identityChecksFor(isSmeLoan(loan))) {
    const result = personCheck(type, loan.loan_applicant, identity, loan.updated_at)
    if (result) results.set(result.kind, result)
  }
  const statement = statementResult(loan)
  if (statement) results.set(statement.kind, statement)
  return results
}

/** What a check that hasn't run says instead, where the application explains why. */
export function pendingNote(kind: CheckKind, loan: LoanDetail): string {
  if (kind === "cac" && !numberFor("CAC", loan.loan_applicant))
    return "No RC number is on the application, so there's nothing to check."
  if (kind === "drivers_license")
    return "Optional. It runs with the other checks; it passes only if the ID is a driver's licence."
  if (kind !== "bank_statement") return "This check hasn't run yet."
  if (loan.statements.length === 0) return "No statement of account is attached."
  return "The statement is still being read."
}
