import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnSectorChanged } from "@/features/api/sectors/on-sector-changed"
import { sectorResponseSchema } from "@/features/api/schemas/sectors/sectors.schema"
import type { Sector, SectorInput, SectorResponse } from "@/features/api/types/sectors/sectors.types"

/** POST /api/v1/sectors/: the name must be unique. System administrators only. */
export async function createSectorRequest(input: SectorInput): Promise<Sector> {
  const { data } = await adminAxios.post<SectorResponse>("/api/v1/sectors/", input)
  return sectorResponseSchema.parse(data).data
}

/** Creates a sector. Failures, e.g. a duplicate name, go to the error modal. */
export function useCreateSector() {
  const onChanged = useOnSectorChanged()
  return useMutation({
    mutationFn: createSectorRequest,
    onSuccess: onChanged,
  })
}
