import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { staffUserResponseSchema } from "@/features/api/schemas/users/users.schema"
import type { MccLevelRequest, StaffUser, StaffUserResponse } from "@/features/api/types/users/users.types"
import { useOnUserChanged } from "./on-user-changed"

/** PUT /api/v1/users/{id}/mcc-level/: sets an MCC member's level, 1 to 3 (409 for anyone else). Administrators only. */
export async function changeMccLevelRequest({ id, input }: MccLevelRequest): Promise<StaffUser> {
  const { data } = await adminAxios.put<StaffUserResponse>(`/api/v1/users/${id}/mcc-level/`, input)
  return staffUserResponseSchema.parse(data).data
}

/** Changes an MCC member's level. Failures go to the error modal. */
export function useChangeMccLevel() {
  const onChanged = useOnUserChanged()
  return useMutation({ mutationFn: changeMccLevelRequest, onSuccess: onChanged })
}
