import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { regionPageResponseSchema } from "@/features/api/schemas/regions/regions.schema"
import { cleanParams } from "@/features/api/shared/params"
import type { RegionListParams, RegionPage, RegionPageResponse } from "@/features/api/types/regions/regions.types"

/** GET /api/v1/regions/: live regions by name, each with its number of branches. */
export async function fetchRegionsRequest(params: RegionListParams): Promise<RegionPage> {
  const { data } = await adminAxios.get<RegionPageResponse>("/api/v1/regions/", { params: cleanParams(params) })
  return regionPageResponseSchema.parse(data).data
}

/** One page of regions. They rarely change, so a page is kept for a few minutes. */
export function useRegions(params: RegionListParams, { enabled = true } = {}) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_REGIONS, params],
    queryFn: () => fetchRegionsRequest(params),
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
    enabled,
  })
}
