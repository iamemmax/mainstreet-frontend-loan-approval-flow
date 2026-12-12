import { z } from "zod"
import { creditHistorySchema } from "@/features/applications/schemas/application"
import { staffRoleSchema } from "../users/users.schema"

/**
 * The credit report and staff comments on a loan application. The loans API doesn't have these yet, so the stand-in
 * backend serves them in the shape below until it does.
 */

/** One comment left on the application. */
export const loanCommentSchema = z.object({
  id: z.string(),
  author_id: z.string(),
  author_name: z.string(),
  author_role: staffRoleSchema,
  body: z.string(),
  /** ISO date-time. */
  created_at: z.string(),
})

export const loanCommentListSchema = z.array(loanCommentSchema)

/** POST /loans/{id}/comments/ */
export const loanCommentInputSchema = z.object({
  body: z.string().trim().min(1, "Write a comment").max(2000, "Keep it under 2,000 characters"),
})

/** The borrower's credit report from the bureaus, pulled when the bureau checks run; null until then. */
export const loanCreditReportSchema = creditHistorySchema.nullable()
