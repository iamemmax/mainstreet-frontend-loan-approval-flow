import { useQueryClient } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"

/** After any region change: refresh the list, its history and the activity log, and the branches and users that show it. */
export function useOnRegionChanged() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_REGIONS })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_REGION_ACTIVITY })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_ACTIVITY_LOGS })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_BRANCHES })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_USERS })
  }
}
