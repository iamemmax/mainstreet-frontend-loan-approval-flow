import type { z } from "zod"
import type {
  accountActionInputSchema,
  accountActionResponseSchema,
  accountActionSchema,
  staffRoleSchema,
  staffUserPageResponseSchema,
  staffUserPageSchema,
  staffUserResponseSchema,
  staffUserSchema,
  userCreatedResponseSchema,
  userCreatedSchema,
  userCreateInputSchema,
} from "../../schemas/users/users.schema"
import type { userSummarySchema } from "../../schemas/common/summary.schema"
import type { MCC_LEVELS } from "../../schemas/users/users.schema"

export type StaffRole = z.infer<typeof staffRoleSchema>

export type StaffUser = z.infer<typeof staffUserSchema>

export type UserSummary = z.infer<typeof userSummarySchema>

/** GET /users/ query parameters. */
export interface UserListParams {
  page?: number
  /** At most 100. */
  page_size?: number
  search?: string
  role?: StaffRole[]
  is_active?: boolean
  /** A region's id: only users whose branch is in it. */
  region?: string
  /** A branch's id: only users who work from it. */
  branch?: string
}

export type UserCreateInput = z.infer<typeof userCreateInputSchema>

export type UserCreated = z.infer<typeof userCreatedSchema>

export type StaffUserPage = z.infer<typeof staffUserPageSchema>

export type StaffUserPageResponse = z.infer<typeof staffUserPageResponseSchema>

export type UserCreatedResponse = z.infer<typeof userCreatedResponseSchema>

export type AccountActionInput = z.infer<typeof accountActionInputSchema>

export type AccountAction = z.infer<typeof accountActionSchema>

/** Every role but the system administrator, who is only created on the server. */
export type AssignableRole = Exclude<StaffRole, "SYSTEM_ADMINISTRATOR">

/** The three levels of the Micro Credit Committee. */
export type MccLevel = (typeof MCC_LEVELS)[number]

/**
 * PUT /users/{id}/branch/ (UserRoleBranchInRequest): a new role, a new branch, or both; whatever isn't sent stays.
 * The region follows the branch.
 */
export interface UserRoleBranchInput {
  role?: AssignableRole
  branch_id?: string
}

/** PUT /users/{id}/mcc-level/ (MCCLevelInRequest): MCC members only. */
export interface MccLevelInput {
  level: MccLevel
}

export type StaffUserResponse = z.infer<typeof staffUserResponseSchema>

export type AccountActionResponse = z.infer<typeof accountActionResponseSchema>

/** What suspend and unsuspend take: whose account, and why. */
export interface AccountActionRequest {
  id: string
  input: AccountActionInput
}

/** What PUT /users/{id}/branch/ takes: whose role or branch, and what changes. */
export interface UserRoleBranchRequest {
  id: string
  input: UserRoleBranchInput
}

/** What PUT /users/{id}/mcc-level/ takes: which MCC member, and their new level. */
export interface MccLevelRequest {
  id: string
  input: MccLevelInput
}
