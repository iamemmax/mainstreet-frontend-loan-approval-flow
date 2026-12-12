import { useQueryClient } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"

/** After a user's branch or MCC level changes: refresh the users list and the activity log, where the change shows up. */
export function useOnUserChanged() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_USERS })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_ACTIVITY_LOGS })
  }
}
