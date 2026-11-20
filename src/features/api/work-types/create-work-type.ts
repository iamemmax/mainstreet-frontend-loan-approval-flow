import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnWorkTypeChanged } from "@/features/api/work-types/on-work-type-changed"
import { workTypeResponseSchema } from "@/features/api/schemas/work-types/work-types.schema"
import type { WorkType, WorkTypeInput, WorkTypeResponse } from "@/features/api/types/work-types/work-types.types"

/** POST /api/v1/work-types/: the name must be unique within its sector. System administrators only. */
export async function createWorkTypeRequest(input: WorkTypeInput): Promise<WorkType> {
  const { data } = await adminAxios.post<WorkTypeResponse>("/api/v1/work-types/", input)
  return workTypeResponseSchema.parse(data).data
}

/** Creates a type of work. Failures, e.g. a duplicate name, go to the error modal. */
export function useCreateWorkType() {
  const onChanged = useOnWorkTypeChanged()
  return useMutation({
    mutationFn: createWorkTypeRequest,
    onSuccess: onChanged,
  })
}
