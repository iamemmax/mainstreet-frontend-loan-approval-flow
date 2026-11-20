import type {
  CommentAuthor,
  LoanAssessment,
  LoanCheck,
  LoanComment,
  LoanCreditReport,
  RunLoanChecksInput,
  SaveLoanAssessmentInput,
} from "@/features/api/types/loans/loan-review.types"
import type { Session } from "@/features/auth/types"
import { requiredChecks } from "@/features/applications/utils/checks"
import { ApiError } from "@/lib/api/errors"
import { bureauFindings, buildCreditHistory, seededRng } from "../credit-history"
import type { MockStore } from "../store"
import { CHECK_PASSED, PROVIDER, requirePermission } from "./actions"
import { verifyApprovalPin } from "./pin"

/**
 * Checks and comments for loans-API applications, until the API has them. The loans themselves live in the API,
 * so the caller passes the stage and status the API returned, and these handlers apply the API's stage rule.
 */

/** The check results recorded for a loan, oldest first. */
export function listLoanChecks(store: MockStore, loanId: string): LoanCheck[] {
  return store.loanChecks.get(loanId) ?? []
}

/** Checks the loans API runs itself: identity checks with the identity service, and its own statement reading. */
const CHECKED_BY_API = new Set(["bvn", "nin", "cac", "drivers_license", "bank_statement"])

/**
 * Runs every outstanding check the API doesn't run itself (phone, employer, bureaus, screening) through the
 * simulated providers. Credit managers only, at verification, with their PIN.
 */
export function runLoanChecks(store: MockStore, session: Session, input: RunLoanChecksInput): LoanCheck[] {
  requirePermission(session, "verification:run")
  if (input.status !== "ACTIVE") throw new ApiError(409, "cancelled", "This application is cancelled.")
  if (input.stage !== "VERIFICATION") {
    throw new ApiError(409, "not_in_verification", "Checks run while the application is at verification.")
  }
  verifyApprovalPin(store, session.user.id, input.pin)
  const results = [...listLoanChecks(store, input.loan_id)]
  const done = new Set(results.map((result) => result.kind))
  const now = Date.now()
  const outstanding = requiredChecks({ segment: input.segment }).filter(
    (kind) => !CHECKED_BY_API.has(kind) && !done.has(kind) && (!input.kinds || input.kinds.includes(kind)),
  )
  outstanding.forEach((kind, index) => {
    const at = new Date(now + index * 1000).toISOString()
    results.push({ kind, status: "passed", detail: CHECK_PASSED[kind], provider: PROVIDER[kind], at })
  })
  const findings = withCreditReport(store, input.loan_id, results, new Date(now))
  store.loanChecks.set(input.loan_id, findings)
  return findings
}

/**
 * The borrower's credit report. Built from the application's id, so everyone who opens it sees the same report, and
 * kept once built.
 */
function creditReportFor(store: MockStore, loanId: string, pulledAt: Date) {
  let report = store.loanCreditReports.get(loanId)
  if (!report) {
    const seed = {
      id: loanId,
      riskRating: null,
      assessment: null,
      submittedAt: null,
      createdAt: pulledAt.toISOString(),
    }
    report = buildCreditHistory(seed, seededRng(loanId), pulledAt)
    store.loanCreditReports.set(loanId, report)
  }
  return report
}

/** Makes the bureau results agree with the credit report: a bureau reporting a late loan is flagged for review. */
function withCreditReport(store: MockStore, loanId: string, results: LoanCheck[], pulledAt: Date): LoanCheck[] {
  if (!results.some((result) => result.kind.startsWith("bureau_"))) return results
  return bureauFindings(creditReportFor(store, loanId, pulledAt), results)
}

/** Which application's report, and whether it has reached verification, where the bureaus are searched. */
export interface CreditReportRequest {
  loanId: string
  hasReachedVerification: boolean
  /** ISO date-time the report counts as pulled: when the application reached verification. */
  pulledAt: string
}

/** The credit report for a loan; null until it reaches verification. */
export function getLoanCreditReport(store: MockStore, request: CreditReportRequest): LoanCreditReport {
  if (!request.hasReachedVerification) return null
  return creditReportFor(store, request.loanId, new Date(request.pulledAt))
}

/** The credit analyst's saved assessment; null until saved. */
export function getLoanAssessment(store: MockStore, loanId: string): LoanAssessment {
  return store.loanAssessments.get(loanId) ?? null
}

/** Saves the analyst's assessment. Credit analysts only, while the application is at assessment, with their PIN. */
export function saveLoanAssessment(store: MockStore, session: Session, input: SaveLoanAssessmentInput): LoanAssessment {
  requirePermission(session, "assessment:edit")
  // Assessment is the credit analyst's stage; other roles that may edit assessments elsewhere don't act here.
  if (session.user.role !== "credit_analyst") {
    throw new ApiError(403, "forbidden", "Only the credit analyst records the assessment.")
  }
  if (input.status !== "ACTIVE") throw new ApiError(409, "cancelled", "This application is cancelled.")
  if (input.stage !== "ASSESSMENT") {
    throw new ApiError(409, "not_in_assessment", "The assessment is recorded while the application is at assessment.")
  }
  verifyApprovalPin(store, session.user.id, input.pin)
  const assessment = {
    monthly_income: input.monthly_income,
    monthly_expenses: input.monthly_expenses,
    existing_repayments: input.existing_repayments,
    recommendation: input.recommendation,
    notes: input.notes.trim(),
    updated_by_name: input.author_name,
    updated_at: new Date().toISOString(),
  }
  store.loanAssessments.set(input.loan_id, assessment)
  return assessment
}

/** The comments on a loan, oldest first. */
export function listLoanComments(store: MockStore, loanId: string): LoanComment[] {
  return store.loanComments.get(loanId) ?? []
}

/** Adds a comment from the signed-in API user. Anyone who can see the application can comment. */
export function addLoanComment(store: MockStore, loanId: string, author: CommentAuthor, body: string) {
  const comments = [...listLoanComments(store, loanId)]
  comments.push({
    id: `${loanId}-comment-${comments.length + 1}`,
    author_id: author.id,
    author_name: author.name,
    author_role: author.role,
    body,
    created_at: new Date().toISOString(),
  })
  store.loanComments.set(loanId, comments)
  return comments
}
