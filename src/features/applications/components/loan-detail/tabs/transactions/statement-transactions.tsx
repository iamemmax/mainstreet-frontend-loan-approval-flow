"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, ReceiptText } from "lucide-react"
import { EmptyState, ErrorState } from "@/components/shared/empty-state"
import { SegmentedControl } from "@/components/shared/segmented-control"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useLoanStatements } from "@/features/api/loans/loan-statements"
import { useStatementTransactions } from "@/features/api/loans/statement-transactions"
import { useStatementTurnoverAction } from "@/features/api/loans/statement-turnover-action"
import type { StatementDetail } from "@/features/api/types/loans/loan-statements.types"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatCount, pluralize } from "@/lib/format/money"
import { useLoanAccess } from "../../../../hooks/use-loan-access"
import { Section } from "../../../detail/ui"
import {
  EMPTY_LINE,
  FILTER_PARAMS,
  TRANSACTION_FILTERS,
  accountLabel,
  readStatements,
  statementLine,
  type TransactionFilter,
} from "./filters"
import { StatementPicker } from "./statement-picker"
import { TransactionTable } from "./transaction-table"
import { TurnoverBadge, TurnoverSwitch } from "./turnover-cell"

/** Rows a page; statements run to thousands of transactions. */
const PAGE_SIZE = 50

/**
 * Every transaction read off the applicant's statements, one statement at a time, and whether each inflow counts in
 * the bank turnover. The credit analyst, at their stage, can include or leave out each inflow.
 */
export function StatementTransactions({ loan }: { loan: LoanDetail }) {
  const { data, error, isPending, refetch } = useLoanStatements(loan.id)
  const [pickedId, setPickedId] = useState<string | null>(null)

  if (error) {
    return (
      <Section title="Statement transactions">
        <ErrorState error={error} onRetry={() => void refetch()} title="Couldn't load the statements" />
      </Section>
    )
  }
  if (isPending) return <Skeleton className="h-96 w-full rounded-2xl" />

  const statements = readStatements(data.statements)
  if (statements.length === 0) {
    return (
      <Section title="Statement transactions">
        <EmptyState
          icon={<ReceiptText aria-hidden />}
          title="No transactions yet"
          description={
            data.analysing
              ? "The statements are still being read. Their transactions show here once they're done."
              : "They show here once the relationship officer's statements have been read."
          }
        />
      </Section>
    )
  }

  const statement = statements.find((candidate) => candidate.id === pickedId) ?? statements[0]
  return (
    <div className="space-y-4">
      {statements.length > 1 && (
        <StatementPicker statements={statements} selectedId={statement.id} onSelect={setPickedId} />
      )}
      {/* Keyed so the filter and page start afresh on another statement. */}
      <StatementCard key={statement.id} loan={loan} statement={statement} />
    </div>
  )
}

/** One statement's transactions, a page at a time, filtered by whether they count. */
function StatementCard({ loan, statement }: { loan: LoanDetail; statement: StatementDetail }) {
  const [filter, setFilter] = useState<TransactionFilter>("all")
  const [page, setPage] = useState(1)
  const { canAssess } = useLoanAccess(loan)
  const turnoverAction = useStatementTurnoverAction()
  const params = { ...FILTER_PARAMS[filter], page, page_size: PAGE_SIZE }
  const { data, error, isPending, isPlaceholderData, refetch } = useStatementTransactions(loan.id, statement.id, params)

  const changeFilter = (next: TransactionFilter) => {
    setFilter(next)
    setPage(1)
  }

  return (
    <Section title={accountLabel(statement)} description={statementLine(statement)} flush>
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3">
        <SegmentedControl options={TRANSACTION_FILTERS} value={filter} onChange={changeFilter} aria-label="Show" />
        {data && (
          <span className="text-xs text-muted-foreground tabular-nums">{pluralize(data.count, "transaction")}</span>
        )}
      </div>
      {error && <ErrorState error={error} onRetry={() => void refetch()} title="Couldn't load the transactions" />}
      {!error && isPending && <Skeleton className="mx-6 mb-6 h-72 rounded-xl" />}
      {data && data.count === 0 && (
        <p className="border-t px-6 py-10 text-center text-sm text-muted-foreground">{EMPTY_LINE[filter]}</p>
      )}
      {data && data.count > 0 && (
        <div className={isPlaceholderData ? "opacity-60 transition-opacity" : undefined}>
          <TransactionTable
            transactions={data.results}
            turnoverCell={(transaction) =>
              canAssess ? (
                <TurnoverSwitch
                  loanId={loan.id}
                  statementId={statement.id}
                  transaction={transaction}
                  turnoverAction={turnoverAction}
                />
              ) : (
                <TurnoverBadge transaction={transaction} />
              )
            }
          />
          <Pager page={page} total={data.count} hasNext={data.next !== null} onPage={setPage} />
        </div>
      )}
    </Section>
  )
}

/** "51–100 of 412", with the previous and next page. */
function Pager({
  page,
  total,
  hasNext,
  onPage,
}: {
  page: number
  total: number
  hasNext: boolean
  onPage: (page: number) => void
}) {
  const from = (page - 1) * PAGE_SIZE + 1
  const to = Math.min(total, page * PAGE_SIZE)
  return (
    <div className="flex items-center justify-between border-t px-6 py-3 text-xs text-muted-foreground">
      <span aria-live="polite">
        {formatCount(from)}–{formatCount(to)} of {formatCount(total)}
      </span>
      <div className="flex gap-1">
        <Button variant="outline" size="icon-sm" onClick={() => onPage(page - 1)} disabled={page === 1}>
          <ChevronLeft aria-hidden />
          <span className="sr-only">Previous page</span>
        </Button>
        <Button variant="outline" size="icon-sm" onClick={() => onPage(page + 1)} disabled={!hasNext}>
          <ChevronRight aria-hidden />
          <span className="sr-only">Next page</span>
        </Button>
      </div>
    </div>
  )
}
