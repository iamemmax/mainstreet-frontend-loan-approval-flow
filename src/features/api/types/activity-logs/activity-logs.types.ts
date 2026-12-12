import type { z } from "zod"
import type {
  activityCategoriesResponseSchema,
  activityCategorySchema,
  activityLogPageResponseSchema,
  activityLogPageSchema,
  activityLogResponseSchema,
  activityLogSchema,
  activitySourceSchema,
} from "../../schemas/activity-logs/activity-logs.schema"
import type { ACTIVITY_ACTIONS } from "../../schemas/activity-logs/activity-logs.schema"

export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number]

export type ActivitySource = z.infer<typeof activitySourceSchema>

export type ActivityLog = z.infer<typeof activityLogSchema>

/** Query parameters shared by GET /activity-logs/ and each record's activity. */
export interface ActivityLogParams {
  cursor?: string
  /** At most 100. */
  page_size?: number
  search?: string
  category?: string[]
  sub_category?: string[]
  action?: ActivityAction[]
  source?: ActivitySource[]
  actor_id?: string
  /** YYYY-MM-DD in Lagos time, inclusive. */
  start_date?: string
  /** YYYY-MM-DD in Lagos time, inclusive. */
  end_date?: string
  target_model?: string
  target_id?: string
}

export type ActivityCategory = z.infer<typeof activityCategorySchema>

export type ActivityLogPage = z.infer<typeof activityLogPageSchema>

export type ActivityLogResponse = z.infer<typeof activityLogResponseSchema>

export type ActivityLogPageResponse = z.infer<typeof activityLogPageResponseSchema>

export type ActivityCategoriesResponse = z.infer<typeof activityCategoriesResponseSchema>
