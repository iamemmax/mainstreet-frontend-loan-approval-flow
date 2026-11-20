import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { branchPageResponseSchema } from "@/features/api/schemas/branches/branches.schema"
import { cleanParams } from "@/features/api/shared/params"
import type { BranchListParams, BranchPage, BranchPageResponse } from "@/features/api/types/branches/branches.types"

/** GET /api/v1/branches/: live branches, by name. Inactive ones are included unless filtered. */
export async function fetchBranchesRequest(params: BranchListParams): Promise<BranchPage> {
  const { data } = await adminAxios.get<BranchPageResponse>("/api/v1/branches/", {
    params: cleanParams(params),
  })
  return branchPageResponseSchema.parse(data).data
}

/** One page of branches. They rarely change, so a page is kept for a few minutes; the last page stays on screen while the next loads. */
export function useBranches(params: BranchListParams, { enabled = true } = {}) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_BRANCHES, params],
    queryFn: () => fetchBranchesRequest(params),
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
    enabled,
  })
}
