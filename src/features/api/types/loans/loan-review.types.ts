import type { z } from "zod"
import type {
  loanAssessmentSchema,
  loanCheckSchema,
  loanCommentInputSchema,
  loanCommentSchema,
  loanCreditReportSchema,
  runLoanChecksInputSchema,
  saveLoanAssessmentInputSchema,
} from "../../schemas/loans/loan-review.schema"

export type LoanCheck = z.infer<typeof loanCheckSchema>
export type RunLoanChecksInput = z.infer<typeof runLoanChecksInputSchema>
export type LoanComment = z.infer<typeof loanCommentSchema>
export type LoanCommentInput = z.infer<typeof loanCommentInputSchema>
export type LoanCreditReport = z.infer<typeof loanCreditReportSchema>
export type LoanAssessment = z.infer<typeof loanAssessmentSchema>
export type SaveLoanAssessmentInput = z.infer<typeof saveLoanAssessmentInputSchema>

/** Who is commenting, as the API knows them; the stand-in has its own users. */
export interface CommentAuthor {
  id: string
  name: string
  role: LoanComment["author_role"]
}
