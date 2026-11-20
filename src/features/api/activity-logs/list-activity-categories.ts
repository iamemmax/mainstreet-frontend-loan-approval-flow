import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { activityCategoriesResponseSchema } from "@/features/api/schemas/activity-logs/activity-logs.schema"
import type {
  ActivityCategoriesResponse,
  ActivityCategory,
} from "@/features/api/types/activity-logs/activity-logs.types"

/** GET /api/v1/activity-logs/categories/: categories with their sub categories, for filters. */
export async function fetchActivityCategoriesRequest(): Promise<ActivityCategory[]> {
  const { data } = await adminAxios.get<ActivityCategoriesResponse>("/api/v1/activity-logs/categories/")
  return activityCategoriesResponseSchema.parse(data).data
}

/** Activity categories and sub categories for the filters. Rarely change. */
export function useActivityCategories() {
  return useQuery({
    queryKey: QUERY_KEYS.FETCH_ACTIVITY_CATEGORIES,
    queryFn: fetchActivityCategoriesRequest,
    staleTime: 10 * 60_000,
  })
}
