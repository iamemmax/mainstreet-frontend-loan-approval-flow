import { z } from "zod"
import { branchSummarySchema, regionSummarySchema, userSummarySchema } from "../common/summary.schema"
import { pageFields, responseFields } from "../common/response.schema"

/** The API's staff roles. Each loan stage is named after the role that works it. */
export const STAFF_ROLES = [
  "SYSTEM_ADMINISTRATOR",
  "RELATIONSHIP_OFFICER",
  "BRANCH_MANAGER",
  "TEAM_LEAD",
  "BRANCH_SUPERVISOR",
  "HEAD_RETAIL",
  "HEAD_SME",
  "CREDIT_ANALYST",
  "MCC",
  "BCC",
  "DISBURSEMENT",
] as const

export const staffRoleSchema = z.enum(STAFF_ROLES)

/** What each API role is called in the app, everywhere a role is shown or picked. */
export const STAFF_ROLE_LABELS: Record<(typeof STAFF_ROLES)[number], string> = {
  SYSTEM_ADMINISTRATOR: "System administrator",
  RELATIONSHIP_OFFICER: "Relationship officer",
  BRANCH_MANAGER: "Branch manager",
  TEAM_LEAD: "Team lead",
  BRANCH_SUPERVISOR: "Branch supervisor",
  HEAD_RETAIL: "Branch supervisor",
  HEAD_SME: "Head SME",
  CREDIT_ANALYST: "Credit analyst",
  MCC: "MCC",
  BCC: "BCC",
  DISBURSEMENT: "Disbursement",
}

/** The three levels of the Micro Credit Committee. New MCC members start at level 1. */
export const MCC_LEVELS = [1, 2, 3] as const
/**
 * The roles the app shows. The old branch supervisor role (BRANCH_SUPERVISOR) is retired: head retail is now called the
 * branch supervisor. The backend still has the role until it drops it.
 */
export const SHOWN_STAFF_ROLES = STAFF_ROLES.filter((role) => role !== "BRANCH_SUPERVISOR")

/** Roles an administrator can give a new user. System administrators are only created on the server. */
export const ASSIGNABLE_ROLES = SHOWN_STAFF_ROLES.filter((role) => role !== "SYSTEM_ADMINISTRATOR")

/** A staff user as the API returns them (UserOut). */
export const staffUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  role: staffRoleSchema,
  role_label: z.string(),
  /** The loan flows their role is part of (RETAIL, SME); empty for system administrators. */
  role_categories: z.array(z.string()).default([]),
  /** Branch they work from; null when none. */
  branch: branchSummarySchema.nullable(),
  /** Their branch's region; null when they have no branch. */
  region: regionSummarySchema.nullable().default(null),
  /** MCC members only: their level, 1 to 3; null for everyone else. */
  mcc_level: z.number().int().nullable().default(null),
  /** False while they still have the default password they were given. */
  changed_password: z.boolean(),
  /** Whether they've set the security PIN that confirms advancing and returning applications. */
  has_pin: z.boolean().default(false),
  is_active: z.boolean(),
  /** ISO date-time; null until their first sign-in. */
  last_login: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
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

/** PUT /users/{id}/branch/ and /mcc-level/: the user after the change. */
export const staffUserResponseSchema = z.object({ ...responseFields, data: staffUserSchema })
