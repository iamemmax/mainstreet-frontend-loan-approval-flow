import { useQueryClient } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"

/** After any sector change: refresh the list, its history and the activity log, where the change shows up. */
export function useOnSectorChanged() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_SECTORS })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_SECTOR_ACTIVITY })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_ACTIVITY_LOGS })
    // Types of work show their sector's name.
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_WORK_TYPES })
  }
}
