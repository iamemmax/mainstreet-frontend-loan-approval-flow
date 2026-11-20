import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnWorkTypeChanged } from "@/features/api/work-types/on-work-type-changed"
import { workTypeResponseSchema } from "@/features/api/schemas/work-types/work-types.schema"
import type { WorkType, WorkTypeResponse, UpdateWorkTypeInput } from "@/features/api/types/work-types/work-types.types"

/** PUT /api/v1/work-types/{id}/: replaces every editable field. System administrators only. */
export async function updateWorkTypeRequest({ id, input }: UpdateWorkTypeInput): Promise<WorkType> {
  const { data } = await adminAxios.put<WorkTypeResponse>(`/api/v1/work-types/${id}/`, input)
  return workTypeResponseSchema.parse(data).data
}

/** Saves every field of a type of work. Failures, field errors included, go to the error modal. */
export function useUpdateWorkType() {
  const onChanged = useOnWorkTypeChanged()
  return useMutation({
    mutationFn: updateWorkTypeRequest,
    onSuccess: onChanged,
  })
}
