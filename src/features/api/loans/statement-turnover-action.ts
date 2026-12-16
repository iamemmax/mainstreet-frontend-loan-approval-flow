import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { statementTurnoverActionResponseSchema } from "@/features/api/schemas/loans/loan-statements.schema"
import type {
  StatementTurnoverAction,
  StatementTurnoverActionInput,
  StatementTurnoverActionResponse,
  StatementTransactionsPage,
  TurnoverStatus,
} from "@/features/api/types/loans/loan-statements.types"
import { onStatementsChanged } from "./on-statements-changed"

/**
 * POST /api/v1/loans/{id}/statements/turnover-action/: counts a transaction in the turnover (INCLUDED) or leaves it out
 * (NOT_INCLUDED). When that changes it, the statement's turnover, the bank turnover and the appraisal are worked out
 * again before it answers. Credit analysts only, at CREDIT_ANALYST; 409 for a removed or unread statement.
 */
export async function statementTurnoverActionRequest({
  id,
  statementId,
  transactionId,
  turnoverStatus,
}: StatementTurnoverActionInput): Promise<StatementTurnoverAction> {
  const body = { statement_id: statementId, transaction_id: transactionId, turnover_status: turnoverStatus }
  const { data } = await adminAxios.post<StatementTurnoverActionResponse>(
    `/api/v1/loans/${id}/statements/turnover-action/`,
    body,
  )
  return statementTurnoverActionResponseSchema.parse(data).data
}

/** The cached pages of one statement's transactions, whatever their filters. */
function transactionPagesKey(id: string, statementId: string) {
  return [...QUERY_KEYS.FETCH_STATEMENT_TRANSACTIONS, id, statementId]
}

/** The page with one transaction's turnover status changed; other transactions as they were. */
function withTurnoverStatus(
  page: StatementTransactionsPage | undefined,
  transactionId: string,
  turnoverStatus: TurnoverStatus,
): StatementTransactionsPage | undefined {
  if (!page) return page
  const results = page.results.map((transaction) =>
    transaction.id === transactionId ? { ...transaction, turnover_status: turnoverStatus } : transaction,
  )
  return { ...page, results }
}

/**
 * Includes a transaction in the turnover or leaves it out. The switch flips at once (and flips back if the request
 * fails); afterwards the transactions and everything built from them are fetched again, whatever the answer said.
 */
export function useStatementTurnoverAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: statementTurnoverActionRequest,
    onMutate: async ({ id, statementId, transactionId, turnoverStatus }) => {
      const queryKey = transactionPagesKey(id, statementId)
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueriesData<StatementTransactionsPage>({ queryKey })
      queryClient.setQueriesData<StatementTransactionsPage>({ queryKey }, (page) =>
        withTurnoverStatus(page, transactionId, turnoverStatus),
      )
      return { previous }
    },
    onError: (_error, _input, context) => {
      for (const [queryKey, page] of context?.previous ?? []) queryClient.setQueryData(queryKey, page)
    },
    onSettled: (_data, _error, { id }) => {
      void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_STATEMENT_TRANSACTIONS, id] })
      void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_STATEMENTS, id] })
      onStatementsChanged(queryClient, id)
    },
  })
}
