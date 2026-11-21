import { z } from "zod"
import { creditHistorySchema, verificationResultSchema } from "@/features/applications/schemas/application"
import { staffRoleSchema } from "../users/users.schema"

/**
 * Verification checks, the credit report, the credit assessment and staff comments on a loan application. The loans API doesn't have these yet, so the
 * stand-in backend serves them in the shape below until it does.
 */

/** One check's result: BVN, NIN, a bureau, screening and so on. */
export const loanCheckSchema = verificationResultSchema

export const loanCheckListSchema = z.array(loanCheckSchema)

/** POST /loans/{id}/checks/run/: what the stand-in needs to enforce the API's rules. */
export const runLoanChecksInputSchema = z.object({
  loan_id: z.string(),
  stage: z.string(),
  status: z.string(),
  /** Picks CAC (SME) or employer (Retail) among the checks. */
  segment: z.enum(["retail", "sme"]),
  pin: z.string(),
  /** Only these checks; all outstanding ones when left out, none when empty (just confirms the PIN). */
  kinds: z.array(z.string()).optional(),
})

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
