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

/** GET /api/v1/sectors/{id}/activity/: the sector's trail, newest first. Works for deleted ones too. */
export async function fetchSectorActivityRequest(id: string, params: ActivityLogParams): Promise<ActivityLogPage> {
  const { data } = await adminAxios.get<ActivityLogPageResponse>(`/api/v1/sectors/${id}/activity/`, {
    params: cleanParams(params),
    paramsSerializer: REPEAT_LISTS,
  })
  return activityLogPageResponseSchema.parse(data).data
}

/** A sector's activity, a page at a time; `fetchNextPage` loads older entries. */
export function useSectorActivity(id: string, { enabled = true } = {}) {
  return useInfiniteQuery({
    queryKey: [...QUERY_KEYS.FETCH_SECTOR_ACTIVITY, id],
    queryFn: ({ pageParam }) => fetchSectorActivityRequest(id, { cursor: pageParam, page_size: 20 }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => cursorFrom(page.next),
    staleTime: 30_000,
    enabled,
  })
}
