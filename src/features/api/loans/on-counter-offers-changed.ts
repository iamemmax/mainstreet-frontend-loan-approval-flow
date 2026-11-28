import type { QueryClient } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"

/** After a counter offer is made, deleted or sent: refresh the application's counter offers, its trail and the dashboard's counter-offer figures. */
export function onCounterOffersChanged(queryClient: QueryClient, loanId: string) {
  void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_COUNTER_OFFERS, loanId] })
  void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_ACTIVITY, loanId] })
  void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DASHBOARD })
}
