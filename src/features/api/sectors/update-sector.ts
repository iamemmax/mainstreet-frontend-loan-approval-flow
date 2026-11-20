import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnSectorChanged } from "@/features/api/sectors/on-sector-changed"
import { sectorResponseSchema } from "@/features/api/schemas/sectors/sectors.schema"
import type { Sector, SectorResponse, UpdateSectorInput } from "@/features/api/types/sectors/sectors.types"

/** PUT /api/v1/sectors/{id}/: replaces every editable field. System administrators only. */
export async function updateSectorRequest({ id, input }: UpdateSectorInput): Promise<Sector> {
  const { data } = await adminAxios.put<SectorResponse>(`/api/v1/sectors/${id}/`, input)
  return sectorResponseSchema.parse(data).data
}

/** Saves every field of a sector. Failures, field errors included, go to the error modal. */
export function useUpdateSector() {
  const onChanged = useOnSectorChanged()
  return useMutation({
    mutationFn: updateSectorRequest,
    onSuccess: onChanged,
  })
}
