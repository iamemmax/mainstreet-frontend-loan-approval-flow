import type { z } from "zod"
import type {
  changePasswordInputSchema,
  currentUserResponseSchema,
  currentUserSchema,
  loginInputSchema,
  loginResponseSchema,
  loginResultSchema,
} from "../../schemas/auth/auth.schema"

export type LoginInput = z.infer<typeof loginInputSchema>

export type LoginResult = z.infer<typeof loginResultSchema>

export type ChangePasswordInput = z.infer<typeof changePasswordInputSchema>

/** POST /auth/pin/: sets or replaces the caller's security PIN; their password proves it's them. */
export interface SetPinInput {
  /** Exactly 4 digits, as a string, e.g. "0482". */
  pin: string
  password: string
}

/** POST /auth/token/refresh/. The refresh token sent is retired; the new one replaces it. */
export interface TokenPair {
  access: string
  refresh: string
}

export type LoginResponse = z.infer<typeof loginResponseSchema>

/** The signed-in user, as AuthContext holds it. */
export type CurrentUser = z.infer<typeof currentUserSchema>

export type CurrentUserResponse = z.infer<typeof currentUserResponseSchema>
