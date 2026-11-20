import { adminTokenlessAxios } from "@/lib/axios"
import { loginResponseSchema } from "@/features/api/schemas/auth/auth.schema"
import type { LoginInput, LoginResponse, LoginResult } from "@/features/api/types/auth/auth.types"

/**
 * POST /api/v1/auth/login/: email and password for a token pair and the user. Sent without a token, so a wrong
 * password (401) doesn't set off the token refresh. The sign-in hook lives in features/auth, which also starts the
 * session.
 */
export async function loginRequest(input: LoginInput): Promise<LoginResult> {
  const { data } = await adminTokenlessAxios.post<LoginResponse>("/api/v1/auth/login/", input)
  return loginResponseSchema.parse(data).data
}
