import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { currentUserResponseSchema } from "@/features/api/schemas/auth/auth.schema"
import type { ChangePasswordInput, CurrentUser, CurrentUserResponse } from "@/features/api/types/auth/auth.types"
import { useAuth } from "@/features/auth/hooks/AuthContext"

/** POST /api/v1/auth/password/change/: returns the user with `changed_password` now true. Tokens stay valid. */
export async function changePasswordRequest(input: ChangePasswordInput): Promise<CurrentUser> {
  const { data } = await adminAxios.post<CurrentUserResponse>("/api/v1/auth/password/change/", input)
  return currentUserResponseSchema.parse(data).data
}

/** Changes the signed-in user's password. Failures, e.g. a wrong current password, go to the error modal. */
export function useChangePassword() {
  const { authDispatch } = useAuth()
  return useMutation({
    mutationFn: changePasswordRequest,
    // The returned user has `changed_password: true`; AuthContext takes it in place of the old one.
    onSuccess: (user) => authDispatch?.({ type: "LOGIN", payload: user }),
  })
}
