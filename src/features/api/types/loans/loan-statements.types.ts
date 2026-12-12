import type { z } from "zod"
import type {
  loanStatementsResponseSchema,
  loanStatementsSchema,
  statementDetailSchema,
} from "../../schemas/loans/loan-statements.schema"
import type { StoredFile } from "../uploads/uploads.types"

export type StatementDetail = z.infer<typeof statementDetailSchema>

export type LoanStatements = z.infer<typeof loanStatementsSchema>

export type LoanStatementsResponse = z.infer<typeof loanStatementsResponseSchema>

/** PATCH /loans/{id}/statements/: files already uploaded with purpose STATEMENT. */
export interface AddLoanStatementsInput {
  id: string
  statements: { file: StoredFile }[]
}

/** POST /loans/{id}/statements/remove/: active statements to remove; at least one must be left. */
export interface RemoveLoanStatementsInput {
  id: string
  statementIds: string[]
}
