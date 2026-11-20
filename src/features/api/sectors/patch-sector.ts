import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnSectorChanged } from "@/features/api/sectors/on-sector-changed"
import { sectorResponseSchema } from "@/features/api/schemas/sectors/sectors.schema"
import type { Sector, SectorResponse, PatchSectorInput } from "@/features/api/types/sectors/sectors.types"

/** PATCH /api/v1/sectors/{id}/: only the fields sent, e.g. `{ is_active: false }`. */
export async function patchSectorRequest({ id, patch }: PatchSectorInput): Promise<Sector> {
  const { data } = await adminAxios.patch<SectorResponse>(`/api/v1/sectors/${id}/`, patch)
  return sectorResponseSchema.parse(data).data
}

/** Changes some fields of a sector, e.g. switching it on or off. Failures go to the error modal. */
export function usePatchSector() {
  const onChanged = useOnSectorChanged()
  return useMutation({
    mutationFn: patchSectorRequest,
    onSuccess: onChanged,
  })
}
