import { useInfiniteQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { activityLogPageResponseSchema } from "@/features/api/schemas/activity-logs/activity-logs.schema"
import { cleanParams, cursorFrom, REPEAT_LISTS } from "@/features/api/shared/params"
import type {
  ActivityLogPage,
  ActivityLogPageResponse,
  ActivityLogParams,
} from "@/features/api/types/activity-logs/activity-logs.types"

/**
 * GET /api/v1/loans/{id}/activity/: the application's trail, newest first, including its records. Works for
 * cancelled and deleted applications. System administrators only for now (403 for everyone else).
 */
export async function fetchLoanActivityRequest(id: string, params: ActivityLogParams): Promise<ActivityLogPage> {
  const { data } = await adminAxios.get<ActivityLogPageResponse>(`/api/v1/loans/${id}/activity/`, {
    params: cleanParams(params),
    paramsSerializer: REPEAT_LISTS,
  })
  return activityLogPageResponseSchema.parse(data).data
}

/** An application's activity, a page at a time; `fetchNextPage` loads older entries. */
export function useLoanActivity(id: string) {
  return useInfiniteQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_ACTIVITY, id],
    queryFn: ({ pageParam }) => fetchLoanActivityRequest(id, { cursor: pageParam, page_size: 20 }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => cursorFrom(page.next),
    staleTime: 30_000,
    enabled: Boolean(id),
    // A 403 means the role can't see it yet; asking again won't change that.
    retry: false,
  })
}
