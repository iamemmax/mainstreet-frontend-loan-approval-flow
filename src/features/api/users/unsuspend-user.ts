import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { accountActionResponseSchema } from "@/features/api/schemas/users/users.schema"
import type { AccountAction, AccountActionRequest, AccountActionResponse } from "@/features/api/types/users/users.types"

/** POST /api/v1/users/{id}/unsuspend/: they can sign in again. The reason is recorded. */
export async function unsuspendUserRequest({ id, input }: AccountActionRequest): Promise<AccountAction> {
  const { data } = await adminAxios.post<AccountActionResponse>(`/api/v1/users/${id}/unsuspend/`, input)
  return accountActionResponseSchema.parse(data).data
}

/** Unsuspends a staff account. Failures go to the error modal. */
export function useUnsuspendUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: unsuspendUserRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_USERS })
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_ACTIVITY_LOGS })
    },
  })
}
