import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnSectorChanged } from "@/features/api/sectors/on-sector-changed"
import type { SectorDeleteResponse } from "@/features/api/types/sectors/sectors.types"

/** DELETE /api/v1/sectors/{id}/: a soft delete; it disappears everywhere but its history is kept. It can't be deleted while it has types of work (409). */
export async function deleteSectorRequest(id: string): Promise<void> {
  await adminAxios.delete<SectorDeleteResponse>(`/api/v1/sectors/${id}/`)
}

/** Deletes a sector. The confirm dialog shows a failure itself. */
export function useDeleteSector() {
  const onChanged = useOnSectorChanged()
  return useMutation({
    mutationFn: deleteSectorRequest,
    meta: { handlesOwnErrors: true },
    onSuccess: onChanged,
  })
}
