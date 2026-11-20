import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnWorkTypeChanged } from "@/features/api/work-types/on-work-type-changed"
import type { WorkTypeDeleteResponse } from "@/features/api/types/work-types/work-types.types"

/** DELETE /api/v1/work-types/{id}/: a soft delete; it disappears everywhere but its history is kept. */
export async function deleteWorkTypeRequest(id: string): Promise<void> {
  await adminAxios.delete<WorkTypeDeleteResponse>(`/api/v1/work-types/${id}/`)
}

/** Deletes a type of work. The confirm dialog shows a failure itself. */
export function useDeleteWorkType() {
  const onChanged = useOnWorkTypeChanged()
  return useMutation({
    mutationFn: deleteWorkTypeRequest,
    meta: { handlesOwnErrors: true },
    onSuccess: onChanged,
  })
}
