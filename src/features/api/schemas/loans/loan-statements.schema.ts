import { z } from "zod"
import { pageFields, responseFields } from "../common/response.schema"
import { statementSchema } from "./loans.schema"

/** Whether an inflow counts in the bank turnover; the credit analyst can leave one out. */
/** Why the statement analysis left an inflow out of the turnover. */
export const EXCLUSION_REASONS = ["REVERSAL", "ROUND_TRIPPING", "DUPLICATE", "RETURNED_CHEQUE"] as const

export const TURNOVER_STATUSES = ["INCLUDED", "NOT_INCLUDED"] as const

/** One transaction read off a statement (StatementTransactionOut). Naira; null where the column is empty. */
export const statementTransactionSchema = z.object({
  id: z.string(),
  /** Its place in the statement, from 0, oldest first. */
  position: z.number().int(),
  /** ISO date it was posted. */
  date: z.string(),
  /** ISO date, when the statement prints one. */
  value_date: z.string().nullable(),
  description: z.string(),
  debit: z.string().nullable(),
  credit: z.string().nullable(),
  /** The running balance after it, as printed. */
  balance: z.string().nullable(),
  /** Whether it's an inflow (every credit, for now). */
  counts_as_inflow: z.boolean(),
  /** An inflow counts in the turnover only while INCLUDED. */
  turnover_status: z.enum(TURNOVER_STATUSES),
  /**
   * Why the analysis left it out of the turnover, from its narration; null when it didn't. Kept when a credit analyst
   * includes it again. Unknown reasons read as null.
   */
  exclusion_reason: z.enum(EXCLUSION_REASONS).nullable().catch(null),
})

/** What each reason the analysis left an inflow out is called. */
export const EXCLUSION_REASON_LABELS: Record<(typeof EXCLUSION_REASONS)[number], string> = {
  REVERSAL: "Reversal",
  ROUND_TRIPPING: "Round tripping",
  DUPLICATE: "Duplicate",
  RETURNED_CHEQUE: "Returned cheque",
}

/** A statement with what its analysis found (StatementDetailOut). */
export const statementDetailSchema = statementSchema.extend({
  /** False once removed: kept, but no longer counted. */
  is_active: z.boolean(),
  /** As found on the statement; empty until it's read. */
  bank_name: z.string(),
  account_name: z.string(),
  account_number: z.string(),
  /** What the analysis couldn't check or found odd. */
  warnings: z.array(z.string()),
  /** ISO date-time. */
  created_at: z.string(),
  /** Oldest first; none until COMPLETED. */
  transactions: z.array(statementTransactionSchema),
})

/** An application's statements (LoanStatementsOut). */
export const loanStatementsSchema = z.object({
  loan_id: z.string(),
  reference: z.string(),
  /** The most active statements an application can have. */
  max_statements: z.number().int(),
  active_statements: z.number().int(),
  /** A statement is still being read; the bank turnover is rebuilt once none is. */
  analysing: z.boolean(),
  /** Oldest first. */
  statements: z.array(statementDetailSchema),
})

/** GET, PATCH /loans/{id}/statements/ and POST /loans/{id}/statements/remove/ */
export const loanStatementsResponseSchema = z.object({ ...responseFields, data: loanStatementsSchema })

/** GET /loans/{id}/statements/{statement_id}/transactions/: one page, oldest first. */
export const statementTransactionsResponseSchema = z.object({
  ...responseFields,
  data: z.object({ ...pageFields, results: z.array(statementTransactionSchema) }),
})

/** POST /loans/{id}/statements/turnover-action/ (StatementTurnoverActionOut). */
export const statementTurnoverActionResponseSchema = z.object({
  ...responseFields,
  data: z.object({
    /** False when it already had that status: nothing was recalculated. */
    changed: z.boolean(),
    /** The statement with its recalculated turnover. */
    statement: statementSchema,
  }),
})
