import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnRegionChanged } from "@/features/api/regions/on-region-changed"
import type { RegionDeleteResponse } from "@/features/api/types/regions/regions.types"

/** DELETE /api/v1/regions/{id}/: a soft delete. A region that still has branches can't be deleted (409). */
export async function deleteRegionRequest(id: string): Promise<void> {
  await adminAxios.delete<RegionDeleteResponse>(`/api/v1/regions/${id}/`)
}

/** Deletes a region. The confirm dialog shows a failure itself. */
export function useDeleteRegion() {
  const onChanged = useOnRegionChanged()
  return useMutation({ mutationFn: deleteRegionRequest, meta: { handlesOwnErrors: true }, onSuccess: onChanged })
}
