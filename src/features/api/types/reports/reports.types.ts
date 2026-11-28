import type { z } from "zod"
import type {
  cancellationCategorySchema,
  cancellationReportResponseSchema,
  cancellationReportSchema,
  loanProgressPageSchema,
  loanProgressParamsSchema,
  loanProgressResponseSchema,
  loanProgressSchema,
  progressBucketSchema,
  stageDurationSchema,
  stageDurationsResponseSchema,
} from "../../schemas/reports/reports.schema"

export type ProgressBucket = z.infer<typeof progressBucketSchema>
export type LoanProgress = z.infer<typeof loanProgressSchema>
export type LoanProgressPage = z.infer<typeof loanProgressPageSchema>
export type LoanProgressParams = z.infer<typeof loanProgressParamsSchema>
export type LoanProgressResponse = z.infer<typeof loanProgressResponseSchema>
export type StageDuration = z.infer<typeof stageDurationSchema>
export type StageDurationsResponse = z.infer<typeof stageDurationsResponseSchema>
export type CancellationCategory = z.infer<typeof cancellationCategorySchema>
export type CancellationReport = z.infer<typeof cancellationReportSchema>
export type CancellationReportResponse = z.infer<typeof cancellationReportResponseSchema>
