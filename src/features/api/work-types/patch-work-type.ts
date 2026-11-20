import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnWorkTypeChanged } from "@/features/api/work-types/on-work-type-changed"
import { workTypeResponseSchema } from "@/features/api/schemas/work-types/work-types.schema"
import type { WorkType, WorkTypeResponse, PatchWorkTypeInput } from "@/features/api/types/work-types/work-types.types"

/** PATCH /api/v1/work-types/{id}/: only the fields sent, e.g. `{ is_active: false }`. */
export async function patchWorkTypeRequest({ id, patch }: PatchWorkTypeInput): Promise<WorkType> {
  const { data } = await adminAxios.patch<WorkTypeResponse>(`/api/v1/work-types/${id}/`, patch)
  return workTypeResponseSchema.parse(data).data
}

/** Changes some fields of a type of work, e.g. switching it on or off. Failures go to the error modal. */
export function usePatchWorkType() {
  const onChanged = useOnWorkTypeChanged()
  return useMutation({
    mutationFn: patchWorkTypeRequest,
    onSuccess: onChanged,
  })
}
