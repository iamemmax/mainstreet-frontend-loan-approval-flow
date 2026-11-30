import { z } from "zod"
import { cursorPageFields, responseFields } from "../common/response.schema"

export const ACTIVITY_ACTIONS = [
  "CREATE",
  "UPDATE",
  "DELETE",
  "ACTIVATE",
  "DEACTIVATE",
  "LOGIN",
  "LOGIN_FAILED",
  "SUSPEND",
  "UNSUSPEND",
  "CANCEL",
  "ADVANCE",
  "RETURN",
  "VERIFY",
  "ANALYSE",
  "RECOMMEND",
  "SEND",
  "ACCEPT",
  "REJECT",
  "VOTE",
] as const
export const activityActionSchema = z.enum(ACTIVITY_ACTIONS)

export const ACTIVITY_ACTION_LABELS: Record<(typeof ACTIVITY_ACTIONS)[number], string> = {
  CREATE: "Create",
  UPDATE: "Update",
  DELETE: "Delete",
  ACTIVATE: "Activate",
  DEACTIVATE: "Deactivate",
  LOGIN: "Login",
  LOGIN_FAILED: "Failed login",
  SUSPEND: "Suspend",
  UNSUSPEND: "Unsuspend",
  CANCEL: "Cancel",
  ADVANCE: "Move to next stage",
  RETURN: "Return",
  VERIFY: "Verify",
  ANALYSE: "Analyse",
  RECOMMEND: "Recommend",
  SEND: "Send",
  ACCEPT: "Accept",
  REJECT: "Reject",
  VOTE: "Vote",
}

export const ACTIVITY_SOURCES = ["API", "ADMIN", "COMMAND", "SYSTEM"] as const
export const activitySourceSchema = z.enum(ACTIVITY_SOURCES)

export const ACTIVITY_SOURCE_LABELS: Record<(typeof ACTIVITY_SOURCES)[number], string> = {
  API: "App",
  ADMIN: "Django admin",
  COMMAND: "Management command",
  SYSTEM: "System",
}

/** One field's change: a create has every `from` null, a delete every `to` null. */
const fieldChangeSchema = z.object({ from: z.unknown(), to: z.unknown() })

/** One entry in the activity trail (ActivityLogOut). */
export const activityLogSchema = z.object({
  id: z.string(),
  created_at: z.string(),
  category: z.string(),
  category_label: z.string(),
  sub_category: z.string(),
  sub_category_label: z.string(),
  /**
   * One of ACTIVITY_ACTIONS, kept as plain text so an action the API adds later still shows (with `action_label`)
   * instead of failing the whole trail.
   */
  action: z.string(),
  action_label: z.string(),
  source: activitySourceSchema,
  description: z.string(),
  /** Null when the system acted. */
  actor_id: z.string().nullable(),
  actor_email: z.string(),
  actor_name: z.string(),
  actor_role: z.string(),
  /** app_label.ModelName, e.g. workflow.LoanProduct. */
  target_model: z.string(),
  target_table: z.string(),
  target_id: z.string(),
  /** How the record was named at the time. */
  target_label: z.string(),
  context_model: z.string(),
  context_id: z.string(),
  changes: z.record(z.string(), fieldChangeSchema),
  request_id: z.string(),
  ip_address: z.string().nullable(),
  user_agent: z.string(),
  method: z.string(),
  path: z.string(),
})

/** Query parameters shared by GET /activity-logs/ and a loan product's activity. */
export const activityLogParamsSchema = z.object({
  cursor: z.string().optional(),
  page_size: z.number().int().positive().max(100).optional(),
  search: z.string().optional(),
  category: z.array(z.string()).optional(),
  sub_category: z.array(z.string()).optional(),
  action: z.array(activityActionSchema).optional(),
  source: z.array(activitySourceSchema).optional(),
  actor_id: z.string().optional(),
  /** YYYY-MM-DD in Lagos time, inclusive. */
  start_date: z.string().optional(),
  /** YYYY-MM-DD in Lagos time, inclusive. */
  end_date: z.string().optional(),
  target_model: z.string().optional(),
  target_id: z.string().optional(),
})

/** GET /activity-logs/categories/: each category with its sub categories, for filters. */
export const activityCategorySchema = z.object({
  value: z.string(),
  label: z.string(),
  sub_categories: z.array(z.object({ value: z.string(), label: z.string(), action: z.string() })),
})

/** GET /activity-logs/ and a product's activity: one page of entries. */
export const activityLogPageSchema = z.object({ ...cursorPageFields, results: z.array(activityLogSchema) })

/** GET /activity-logs/{id}/ */
export const activityLogResponseSchema = z.object({ ...responseFields, data: activityLogSchema })

/** GET /activity-logs/ and GET /loan-products/{id}/activity/ */
export const activityLogPageResponseSchema = z.object({ ...responseFields, data: activityLogPageSchema })

/** GET /activity-logs/categories/ */
export const activityCategoriesResponseSchema = z.object({ ...responseFields, data: z.array(activityCategorySchema) })
