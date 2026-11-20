import type { z } from "zod"
import type {
  activityActionSchema,
  activityCategoriesResponseSchema,
  activityCategorySchema,
  activityLogPageResponseSchema,
  activityLogPageSchema,
  activityLogParamsSchema,
  activityLogResponseSchema,
  activityLogSchema,
  activitySourceSchema,
} from "../../schemas/activity-logs/activity-logs.schema"

export type ActivityAction = z.infer<typeof activityActionSchema>
export type ActivitySource = z.infer<typeof activitySourceSchema>
export type ActivityLog = z.infer<typeof activityLogSchema>
export type ActivityLogParams = z.infer<typeof activityLogParamsSchema>
export type ActivityCategory = z.infer<typeof activityCategorySchema>
export type ActivityLogPage = z.infer<typeof activityLogPageSchema>

export type ActivityLogResponse = z.infer<typeof activityLogResponseSchema>
export type ActivityLogPageResponse = z.infer<typeof activityLogPageResponseSchema>
export type ActivityCategoriesResponse = z.infer<typeof activityCategoriesResponseSchema>
