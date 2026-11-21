import type { z } from "zod"
import type {
  loanCheckSchema,
  loanCommentInputSchema,
  loanCommentSchema,
  loanCreditReportSchema,
  runLoanChecksInputSchema,
} from "../../schemas/loans/loan-review.schema"

export type LoanCheck = z.infer<typeof loanCheckSchema>
export type RunLoanChecksInput = z.infer<typeof runLoanChecksInputSchema>
export type LoanComment = z.infer<typeof loanCommentSchema>
export type LoanCommentInput = z.infer<typeof loanCommentInputSchema>
export type LoanCreditReport = z.infer<typeof loanCreditReportSchema>

/** Who is commenting, as the API knows them; the stand-in has its own users. */
export interface CommentAuthor {
  id: string
  name: string
  role: LoanComment["author_role"]
}
