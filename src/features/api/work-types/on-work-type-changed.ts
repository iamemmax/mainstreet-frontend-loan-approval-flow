import { useQueryClient } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"

/** After any type of work change: refresh the list, its history and the activity log, where the change shows up. */
export function useOnWorkTypeChanged() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_WORK_TYPES })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_WORK_TYPE_ACTIVITY })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_ACTIVITY_LOGS })
  }
}
