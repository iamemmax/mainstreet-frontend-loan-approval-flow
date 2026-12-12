import type { CommentAuthor, LoanComment, LoanCreditReport } from "@/features/api/types/loans/loan-review.types"
import { buildCreditHistory, seededRng } from "../credit-history"
import type { MockStore } from "../store"

/** The credit report and comments for loans-API applications, until the API has them. */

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
