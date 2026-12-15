import type { z } from "zod"
import type {
  loanStatementsResponseSchema,
  loanStatementsSchema,
  statementDetailSchema,
  statementTransactionSchema,
  statementTransactionsResponseSchema,
  statementTurnoverActionResponseSchema,
  TURNOVER_STATUSES,
} from "../../schemas/loans/loan-statements.schema"
import type { StoredFile } from "../uploads/uploads.types"

export type StatementTransaction = z.infer<typeof statementTransactionSchema>

export type TurnoverStatus = (typeof TURNOVER_STATUSES)[number]

export type StatementTransactionsResponse = z.infer<typeof statementTransactionsResponseSchema>

export type StatementTransactionsPage = StatementTransactionsResponse["data"]

export type StatementTurnoverActionResponse = z.infer<typeof statementTurnoverActionResponseSchema>

export type StatementTurnoverAction = StatementTurnoverActionResponse["data"]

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

/** GET /loans/{id}/statements/{statement_id}/transactions/: which page, and which transactions. */
export interface StatementTransactionsParams {
  /** From 1. */
  page: number
  /** At most 100. */
  page_size: number
  /** Only inflows (credits). */
  inflows_only?: boolean
  turnover_status?: TurnoverStatus
}

/** POST /loans/{id}/statements/turnover-action/: include a transaction in the turnover, or leave it out. */
export interface StatementTurnoverActionInput {
  id: string
  statementId: string
  transactionId: string
  turnoverStatus: TurnoverStatus
}
