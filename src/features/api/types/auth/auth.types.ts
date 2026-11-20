import type { z } from "zod"
import type {
  changePasswordInputSchema,
  currentUserResponseSchema,
  currentUserSchema,
  loginInputSchema,
  loginResponseSchema,
  loginResultSchema,
  tokenPairSchema,
} from "../../schemas/auth/auth.schema"

export type LoginInput = z.infer<typeof loginInputSchema>
export type LoginResult = z.infer<typeof loginResultSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordInputSchema>
export type TokenPair = z.infer<typeof tokenPairSchema>

export type LoginResponse = z.infer<typeof loginResponseSchema>

/** The signed-in user, as AuthContext holds it. */
export type CurrentUser = z.infer<typeof currentUserSchema>
export type CurrentUserResponse = z.infer<typeof currentUserResponseSchema>
