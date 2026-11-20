import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { userCreatedResponseSchema } from "@/features/api/schemas/users/users.schema"
import type { UserCreateInput, UserCreated, UserCreatedResponse } from "@/features/api/types/users/users.types"
import { QUERY_KEYS } from "@/features/api/query-keys"

/** POST /api/v1/users/: a new staff user with a generated default password. System administrators only. */
export async function createUserRequest(input: UserCreateInput): Promise<UserCreated> {
  const { data } = await adminAxios.post<UserCreatedResponse>("/api/v1/users/", input)
  return userCreatedResponseSchema.parse(data).data
}

/** Creates a staff user. Failures, e.g. a duplicate email, go to the error modal. */
export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createUserRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FETCH_USERS }),
  })
}
