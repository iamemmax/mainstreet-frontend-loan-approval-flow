import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnRegionChanged } from "@/features/api/regions/on-region-changed"
import { regionResponseSchema } from "@/features/api/schemas/regions/regions.schema"
import type { Region, RegionResponse, UpdateRegionInput } from "@/features/api/types/regions/regions.types"

/** PUT /api/v1/regions/{id}/: replaces the name and description. System administrators only. */
export async function updateRegionRequest({ id, input }: UpdateRegionInput): Promise<Region> {
  const { data } = await adminAxios.put<RegionResponse>(`/api/v1/regions/${id}/`, input)
  return regionResponseSchema.parse(data).data
}

/** Saves a region. Failures go to the error modal. */
export function useUpdateRegion() {
  const onChanged = useOnRegionChanged()
  return useMutation({ mutationFn: updateRegionRequest, onSuccess: onChanged })
}
