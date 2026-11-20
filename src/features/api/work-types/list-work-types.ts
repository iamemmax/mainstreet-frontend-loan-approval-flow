import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { workTypePageResponseSchema } from "@/features/api/schemas/work-types/work-types.schema"
import { cleanParams, REPEAT_LISTS } from "@/features/api/shared/params"
import type {
  WorkTypeListParams,
  WorkTypePage,
  WorkTypePageResponse,
} from "@/features/api/types/work-types/work-types.types"

/** GET /api/v1/work-types/: live types of work, by sector then name. Inactive ones are included unless filtered. */
export async function fetchWorkTypesRequest(params: WorkTypeListParams): Promise<WorkTypePage> {
  const { data } = await adminAxios.get<WorkTypePageResponse>("/api/v1/work-types/", {
    params: cleanParams(params),
    paramsSerializer: REPEAT_LISTS,
  })
  return workTypePageResponseSchema.parse(data).data
}

/** One page of types of work. They rarely change, so a page is kept for a few minutes; the last page stays on screen while the next loads. */
export function useWorkTypes(params: WorkTypeListParams, { enabled = true } = {}) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_WORK_TYPES, params],
    queryFn: () => fetchWorkTypesRequest(params),
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
    enabled,
  })
}
