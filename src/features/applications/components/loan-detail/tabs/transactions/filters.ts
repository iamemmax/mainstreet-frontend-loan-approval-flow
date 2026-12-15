import type { StatementDetail, StatementTransactionsParams } from "@/features/api/types/loans/loan-statements.types"
import { formatDate } from "@/lib/format/date"
import { formatNaira, nairaToKobo } from "@/lib/format/money"

/** Which transactions to list. */
export type TransactionFilter = "all" | "inflows" | "included" | "not-included"

export const TRANSACTION_FILTERS: { value: TransactionFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "inflows", label: "Inflows" },
  { value: "included", label: "In turnover" },
  { value: "not-included", label: "Left out" },
]

/** The API's filters for each choice. Only inflows can count, so the turnover filters look at inflows alone. */
export const FILTER_PARAMS: Record<TransactionFilter, Omit<StatementTransactionsParams, "page" | "page_size">> = {
  all: {},
  inflows: { inflows_only: true },
  included: { inflows_only: true, turnover_status: "INCLUDED" },
  "not-included": { inflows_only: true, turnover_status: "NOT_INCLUDED" },
}

/** What the empty list says for each choice. */
export const EMPTY_LINE: Record<TransactionFilter, string> = {
  all: "No transactions were read off this statement.",
  inflows: "No money came into this account in the period.",
  included: "Every inflow has been left out of the turnover.",
  "not-included": "Nothing has been left out of the turnover.",
}

/** Statements that were read, so have transactions to show. */
export function readStatements(statements: StatementDetail[]): StatementDetail[] {
  return statements.filter((statement) => statement.status === "COMPLETED" && statement.is_active)
}

/** "GTBank · 6789" for a statement's account, or its file name if the account wasn't found. */
export function accountLabel(statement: StatementDetail): string {
  const lastDigits = statement.account_number.slice(-4)
  const label = [statement.bank_name, lastDigits].filter(Boolean).join(" · ")
  return label || statement.file.file_name
}

/** Naira from the API as "₦12,500", or a dash for nothing. */
function money(naira: string | null): string {
  return naira === null ? "—" : formatNaira(nairaToKobo(Number(naira)))
}

/** "1 May 2026 – 31 Oct 2026 · Turnover ₦13,850,000 · ₦2,308,333 a month". */
export function statementLine(statement: StatementDetail): string {
  const parts: string[] = []
  if (statement.period_start && statement.period_end) {
    parts.push(`${formatDate(statement.period_start)} – ${formatDate(statement.period_end)}`)
  }
  parts.push(`Turnover ${money(statement.total_turnover)}`)
  parts.push(`${money(statement.average_monthly_turnover)} a month`)
  return parts.join(" · ")
}
