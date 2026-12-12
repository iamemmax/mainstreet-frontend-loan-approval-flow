import { z } from "zod"
import { responseFields } from "../common/response.schema"
import { statementSchema } from "./loans.schema"

/** One transaction read off a statement (StatementTransactionOut). Naira; null where the column is empty. */
export const statementTransactionSchema = z.object({
  position: z.number().int(),
  /** ISO date it was posted. */
  date: z.string(),
  description: z.string(),
  debit: z.string().nullable(),
  credit: z.string().nullable(),
  /** The running balance after it, as printed. */
  balance: z.string().nullable(),
  /** Whether it counts towards the bank turnover. */
  counts_as_inflow: z.boolean(),
})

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
