import type { QueryClient } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"

/** After a vote is cast or changed: refresh the application's votes and its activity trail. */
export function onVotesChanged(queryClient: QueryClient, loanId: string) {
  void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_VOTES, loanId] })
  void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_ACTIVITY, loanId] })
}
