import { adminAxios } from "@/lib/axios"
import { currentUserResponseSchema } from "@/features/api/schemas/auth/auth.schema"
import type { CurrentUser, CurrentUserResponse } from "@/features/api/types/auth/auth.types"

/** GET /api/v1/auth/me/: the signed-in user. AuthProvider calls it once when the app opens. */
export async function getAuthenticatedUser(): Promise<CurrentUser> {
  const { data } = await adminAxios.get<CurrentUserResponse>("/api/v1/auth/me/")
  return currentUserResponseSchema.parse(data).data
}
