import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { systemConstantsResponseSchema } from "@/features/api/schemas/constants/system-constants.schema"
import type { SystemConstants, SystemConstantsResponse } from "@/features/api/types/constants/system-constants.types"

/** GET /api/v1/constants/: the one set of system constants, with what each is for. Any staff member can read it. */
export async function fetchSystemConstantsRequest(): Promise<SystemConstants> {
  const { data } = await adminAxios.get<SystemConstantsResponse>("/api/v1/constants/")
  return systemConstantsResponseSchema.parse(data).data
}

/** The system constants. Settings change rarely. A failed load shows where it's used, with a retry. */
export function useSystemConstants({ enabled = true } = {}) {
  return useQuery({
    queryKey: QUERY_KEYS.FETCH_SYSTEM_CONSTANTS,
    queryFn: fetchSystemConstantsRequest,
    staleTime: 5 * 60_000,
    enabled,
  })
}
