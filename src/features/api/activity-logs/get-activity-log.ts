import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { activityLogResponseSchema } from "@/features/api/schemas/activity-logs/activity-logs.schema"
import type { ActivityLog, ActivityLogResponse } from "@/features/api/types/activity-logs/activity-logs.types"

/** GET /api/v1/activity-logs/{id}/ */
export async function fetchActivityLogRequest(id: string): Promise<ActivityLog> {
  const { data } = await adminAxios.get<ActivityLogResponse>(`/api/v1/activity-logs/${id}/`)
  return activityLogResponseSchema.parse(data).data
}

/** One activity entry. */
export function useActivityLog(id: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_ACTIVITY_LOG, id],
    queryFn: () => fetchActivityLogRequest(id),
    staleTime: 60_000,
  })
}
