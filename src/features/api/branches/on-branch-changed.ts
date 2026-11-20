import { useQueryClient } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"

/** After any branch change: refresh the list, its history and the activity log, where the change shows up. */
export function useOnBranchChanged() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_BRANCHES })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_BRANCH_ACTIVITY })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_ACTIVITY_LOGS })
    // Users show their branch's name.
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_USERS })
  }
}
