import type React from "react"
import type { z } from "zod"
import type { CurrentUser } from "@/features/api/types/auth/auth.types"
import type { sessionSchema, userSchema, userStatusSchema } from "../schemas/user"

export type User = z.infer<typeof userSchema>
export type UserStatus = z.infer<typeof userStatusSchema>
export type Session = z.infer<typeof sessionSchema>

/** Who is signed in, as AuthProvider holds it. */
export interface AuthState {
  isAuthenticated: boolean
  /** The signed-in user from the API; null while signed out. */
  user: CurrentUser | null
  /** True until the stored sign-in has been checked when the app opens. */
  isLoading: boolean
}

export type AuthAction = { type: "LOGIN"; payload: CurrentUser } | { type: "LOGOUT" } | { type: "STOP_LOADING" }

/** Null only outside AuthProvider. */
export type AuthDispatch = React.Dispatch<AuthAction> | null
