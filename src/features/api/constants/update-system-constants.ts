import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { systemConstantsResponseSchema } from "@/features/api/schemas/constants/system-constants.schema"
import type {
  SystemConstants,
  SystemConstantsPatch,
  SystemConstantsResponse,
} from "@/features/api/types/constants/system-constants.types"

/** PATCH /api/v1/constants/: changes the constants sent. System administrators only. */
export async function updateSystemConstantsRequest(patch: SystemConstantsPatch): Promise<SystemConstants> {
  const { data } = await adminAxios.patch<SystemConstantsResponse>("/api/v1/constants/", patch)
  return systemConstantsResponseSchema.parse(data).data
}

/** Saves the constants and shows them straight away. Failures go to the error modal. */
export function useUpdateSystemConstants() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateSystemConstantsRequest,
    onSuccess: (constants) => {
      queryClient.setQueryData(QUERY_KEYS.FETCH_SYSTEM_CONSTANTS, constants)
      // The change is in the activity trail.
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_ACTIVITY_LOGS })
    },
  })
}
