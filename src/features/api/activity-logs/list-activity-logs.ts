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

/** GET /api/v1/activity-logs/: who did what and when, newest first. System administrators only. */
export async function fetchActivityLogsRequest(params: ActivityLogParams): Promise<ActivityLogPage> {
  const { data } = await adminAxios.get<ActivityLogPageResponse>("/api/v1/activity-logs/", {
    params: cleanParams(params),
    paramsSerializer: REPEAT_LISTS,
  })
  return activityLogPageResponseSchema.parse(data).data
}

/** The activity trail for the given filters, a page at a time; `fetchNextPage` loads older entries. */
export function useActivityLogs(params: Omit<ActivityLogParams, "cursor">) {
  return useInfiniteQuery({
    queryKey: [...QUERY_KEYS.FETCH_ACTIVITY_LOGS, params],
    queryFn: ({ pageParam }) => fetchActivityLogsRequest({ ...params, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => cursorFrom(page.next),
    staleTime: 30_000,
  })
}
