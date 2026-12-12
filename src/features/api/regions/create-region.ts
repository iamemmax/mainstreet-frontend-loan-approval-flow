import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnRegionChanged } from "@/features/api/regions/on-region-changed"
import { regionResponseSchema } from "@/features/api/schemas/regions/regions.schema"
import type { Region, RegionInput, RegionResponse } from "@/features/api/types/regions/regions.types"

/** POST /api/v1/regions/: the name must be unique; the code is generated. System administrators only. */
export async function createRegionRequest(input: RegionInput): Promise<Region> {
  const { data } = await adminAxios.post<RegionResponse>("/api/v1/regions/", input)
  return regionResponseSchema.parse(data).data
}

/** Creates a region. Failures, e.g. a duplicate name, go to the error modal. */
export function useCreateRegion() {
  const onChanged = useOnRegionChanged()
  return useMutation({ mutationFn: createRegionRequest, onSuccess: onChanged })
}
