import { z } from "zod"
import { branchSummarySchema, userSummarySchema } from "../common/summary.schema"
import { pageFields, responseFields } from "../common/response.schema"

/** The API's staff roles. */
export const STAFF_ROLES = [
  "RELATIONSHIP_OFFICER",
  "CREDIT_MANAGER",
  "CREDIT_ANALYST",
  "HEAD_OF_CREDIT",
  "FINAL_APPROVAL",
  "FINANCE_MANAGER",
  "SYSTEM_ADMINISTRATOR",
] as const

export const staffRoleSchema = z.enum(STAFF_ROLES)

/** What each API role is called in the app, everywhere a role is shown or picked. */
export const STAFF_ROLE_LABELS: Record<(typeof STAFF_ROLES)[number], string> = {
  RELATIONSHIP_OFFICER: "Relationship officer",
  CREDIT_MANAGER: "Credit manager",
  CREDIT_ANALYST: "Credit analyst",
  HEAD_OF_CREDIT: "Head of credit",
  FINAL_APPROVAL: "Final approval",
  FINANCE_MANAGER: "Finance manager",
  SYSTEM_ADMINISTRATOR: "System administrator",
}

/** Roles an administrator can give a new user. System administrators are only created on the server. */
export const ASSIGNABLE_ROLES = STAFF_ROLES.filter((role) => role !== "SYSTEM_ADMINISTRATOR")

/** A staff user as the API returns them (UserOut). */
export const staffUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  role: staffRoleSchema,
  role_label: z.string(),
  /** Branch they work from; null when none. */
  branch: branchSummarySchema.nullable(),
  /** False while they still have the default password they were given. */
  changed_password: z.boolean(),
  is_active: z.boolean(),
  /** ISO date-time; null until their first sign-in. */
  last_login: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
})

/** GET /users/ query parameters. */
export const userListParamsSchema = z.object({
  page: z.number().int().positive().optional(),
  page_size: z.number().int().positive().max(100).optional(),
  search: z.string().optional(),
  role: z.array(staffRoleSchema).optional(),
  is_active: z.boolean().optional(),
})

/** POST /users/ */
export const userCreateInputSchema = z.object({
  email: z.email("Enter a valid email address"),
  first_name: z.string().trim().min(1, "Enter their first name"),
  last_name: z.string().trim().min(1, "Enter their last name"),
  role: z.enum(ASSIGNABLE_ROLES, "Choose a role"),
  /** Id of an active branch. The API allows none, but every staff member here works from one. */
  branch_id: z.string().min(1, "Choose their branch"),
})

export const userCreatedSchema = z.object({
  user: staffUserSchema,
  /** Shown once, outside production only. In production it is emailed to the user and this is null. */
  default_password: z.string().nullable(),
})

/** GET /users/: one page of users. */
export const staffUserPageSchema = z.object({ ...pageFields, results: z.array(staffUserSchema) })

/** GET /users/ */
export const staffUserPageResponseSchema = z.object({ ...responseFields, data: staffUserPageSchema })

/** POST /users/ */
export const userCreatedResponseSchema = z.object({ ...responseFields, data: userCreatedSchema })

/** POST /users/{id}/suspend/ and /unsuspend/ (AccountActionInRequest). */
export const accountActionInputSchema = z.object({
  reason: z.string().trim().min(1, "Enter a reason").max(1000, "Keep it under 1,000 characters"),
})

/** A suspension or its lifting, as recorded (AccountActionOut). */
export const accountActionSchema = z.object({
  id: z.string(),
  action: z.enum(["SUSPEND", "UNSUSPEND"]),
  action_label: z.string(),
  reason: z.string(),
  /** The account after the action. */
  user: staffUserSchema,
  performed_by: userSummarySchema.nullable(),
  created_at: z.string(),
})

/** POST /users/{id}/suspend/ and /unsuspend/ */
export const accountActionResponseSchema = z.object({ ...responseFields, data: accountActionSchema })
