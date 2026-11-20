import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { sectorPageResponseSchema } from "@/features/api/schemas/sectors/sectors.schema"
import { cleanParams } from "@/features/api/shared/params"
import type { SectorListParams, SectorPage, SectorPageResponse } from "@/features/api/types/sectors/sectors.types"

/** GET /api/v1/sectors/: live sectors, by name. Inactive ones are included unless filtered. */
export async function fetchSectorsRequest(params: SectorListParams): Promise<SectorPage> {
  const { data } = await adminAxios.get<SectorPageResponse>("/api/v1/sectors/", {
    params: cleanParams(params),
  })
  return sectorPageResponseSchema.parse(data).data
}

/** One page of sectors. They rarely change, so a page is kept for a few minutes; the last page stays on screen while the next loads. */
export function useSectors(params: SectorListParams, { enabled = true } = {}) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_SECTORS, params],
    queryFn: () => fetchSectorsRequest(params),
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
    enabled,
  })
}
