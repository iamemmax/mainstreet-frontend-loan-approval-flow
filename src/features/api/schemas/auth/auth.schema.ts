import { z } from "zod"
import { responseFields } from "../common/response.schema"
import { staffUserSchema } from "../users/users.schema"

/** The signed-in user (GET /auth/me/). Same fields as any staff user. */
export const currentUserSchema = staffUserSchema

/** POST /auth/login/ */
export const loginInputSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
})

export const loginResultSchema = z.object({
  /** JWT, sent as `Authorization: Bearer <access>`. */
  access: z.string(),
  /** JWT, exchanged for a new pair when the access token expires. */
  refresh: z.string(),
  user: currentUserSchema,
})

/** POST /auth/password/change/ */
export const changePasswordInputSchema = z.object({
  current_password: z.string().min(1, "Enter your current password"),
  new_password: z.string().min(1, "Enter a new password"),
})

/** POST /auth/token/refresh/. The refresh token sent is retired; the new one replaces it. */
export const tokenPairSchema = z.object({
  access: z.string(),
  refresh: z.string(),
})

/** POST /auth/login/ */
export const loginResponseSchema = z.object({ ...responseFields, data: loginResultSchema })

/** GET /auth/me/ and POST /auth/password/change/: the signed-in user. */
export const currentUserResponseSchema = z.object({ ...responseFields, data: currentUserSchema })
