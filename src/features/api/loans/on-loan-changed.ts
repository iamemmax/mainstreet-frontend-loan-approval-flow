import type { QueryClient } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"

/**
 * After an application changes (edited, moved, returned or cancelled): keep the answer as the loaded application and
 * refresh the lists, trails, dashboard and reports that count it.
 */
export function onLoanChanged(queryClient: QueryClient, loan: LoanDetail) {
  queryClient.setQueryData([...QUERY_KEYS.FETCH_LOAN, loan.id], loan)
  void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_LOANS })
  void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_ACTIVITY, loan.id] })
  void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_ACTIVITY_LOGS })
  void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DASHBOARD })
  void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.REPORTS })
}
