import type { QueryClient } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"
import type { LoanStatements } from "@/features/api/types/loans/loan-statements.types"

/**
 * After statements are added, removed or finish being read: keep the answer, and refresh what's built from them (the
 * application's statement list, the bank turnover and the appraisal figures) and the activity trail.
 */
export function onStatementsChanged(queryClient: QueryClient, id: string, statements?: LoanStatements) {
  if (statements) queryClient.setQueryData([...QUERY_KEYS.FETCH_LOAN_STATEMENTS, id], statements)
  void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN, id] })
  void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_APPRAISAL_ANALYSIS, id] })
  void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_ACTIVITY, id] })
}
