import { useQueryClient } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"

/** After any product change: refresh the products, their history and the activity log, where the change shows up. */
export function useOnProductChanged() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_LOAN_PRODUCTS })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_LOAN_PRODUCT })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_LOAN_PRODUCT_ACTIVITY })
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_ACTIVITY_LOGS })
  }
}
