import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { currentUserResponseSchema } from "@/features/api/schemas/auth/auth.schema"
import type { CurrentUser, CurrentUserResponse, SetPinInput } from "@/features/api/types/auth/auth.types"

/**
 * POST /api/v1/auth/pin/: sets or replaces the caller's security PIN and returns them with `has_pin: true`. Setting
 * it also lifts the lock 5 wrong PINs put on it. 400 for a wrong password or a PIN that isn't 4 digits.
 */
export async function setPinRequest(input: SetPinInput): Promise<CurrentUser> {
  const { data } = await adminAxios.post<CurrentUserResponse>("/api/v1/auth/pin/", input)
  return currentUserResponseSchema.parse(data).data
}

/** Sets the signed-in user's security PIN. The form shows its own errors (a wrong password, say). */
export function useSetPin() {
  return useMutation({ mutationFn: setPinRequest, meta: { handlesOwnErrors: true } })
}
