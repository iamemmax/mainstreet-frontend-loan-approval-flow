import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { statementTransactionsResponseSchema } from "@/features/api/schemas/loans/loan-statements.schema"
import type {
  StatementTransactionsPage,
  StatementTransactionsParams,
  StatementTransactionsResponse,
} from "@/features/api/types/loans/loan-statements.types"

/**
 * GET /api/v1/loans/{id}/statements/{statement_id}/transactions/: one page of what was read off a statement, oldest
 * first, each with its turnover status. `inflows_only` and `turnover_status` narrow them.
 */
export async function fetchStatementTransactionsRequest(
  id: string,
  statementId: string,
  params: StatementTransactionsParams,
): Promise<StatementTransactionsPage> {
  const { data } = await adminAxios.get<StatementTransactionsResponse>(
    `/api/v1/loans/${id}/statements/${statementId}/transactions/`,
    { params },
  )
  return statementTransactionsResponseSchema.parse(data).data
}

/** A page of a statement's transactions. The page on show stays while the next one loads. */
export function useStatementTransactions(id: string, statementId: string, params: StatementTransactionsParams) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_STATEMENT_TRANSACTIONS, id, statementId, params],
    queryFn: () => fetchStatementTransactionsRequest(id, statementId, params),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  })
}
