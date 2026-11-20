import type { z } from "zod"
import type {
  accountActionInputSchema,
  accountActionResponseSchema,
  accountActionSchema,
  staffRoleSchema,
  staffUserPageResponseSchema,
  staffUserPageSchema,
  staffUserSchema,
  userCreatedResponseSchema,
  userCreatedSchema,
  userCreateInputSchema,
  userListParamsSchema,
} from "../../schemas/users/users.schema"
import type { userSummarySchema } from "../../schemas/common/summary.schema"

export type StaffRole = z.infer<typeof staffRoleSchema>
export type StaffUser = z.infer<typeof staffUserSchema>
export type UserSummary = z.infer<typeof userSummarySchema>
export type UserListParams = z.infer<typeof userListParamsSchema>
export type UserCreateInput = z.infer<typeof userCreateInputSchema>
export type UserCreated = z.infer<typeof userCreatedSchema>
export type StaffUserPage = z.infer<typeof staffUserPageSchema>

export type StaffUserPageResponse = z.infer<typeof staffUserPageResponseSchema>
export type UserCreatedResponse = z.infer<typeof userCreatedResponseSchema>
export type AccountActionInput = z.infer<typeof accountActionInputSchema>
export type AccountAction = z.infer<typeof accountActionSchema>
export type AccountActionResponse = z.infer<typeof accountActionResponseSchema>

/** What suspend and unsuspend take: whose account, and why. */
export interface AccountActionRequest {
  id: string
  input: AccountActionInput
}
