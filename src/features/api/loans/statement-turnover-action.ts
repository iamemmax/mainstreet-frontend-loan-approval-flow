import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { statementTurnoverActionResponseSchema } from "@/features/api/schemas/loans/loan-statements.schema"
import type {
  StatementTurnoverAction,
  StatementTurnoverActionInput,
  StatementTurnoverActionResponse,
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

/** Includes a transaction in the turnover or leaves it out, then refreshes what's built from it. */
export function useStatementTurnoverAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: statementTurnoverActionRequest,
    onSuccess: ({ changed }, { id }) => {
      if (!changed) return
      void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_STATEMENT_TRANSACTIONS, id] })
      void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_STATEMENTS, id] })
      onStatementsChanged(queryClient, id)
    },
  })
}
