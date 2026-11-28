import { z } from "zod"
import { pageFields, responseFields } from "../common/response.schema"
import { loanTotalsSchema } from "../dashboard/dashboard.schema"
import { loanStageSchema } from "../loans/loans.schema"

/**
 * Reports cover the applications the caller may view: a relationship officer's own, every other role's all. Amounts
 * are naira as decimal strings; deleted applications never count.
 */

/** Active applications at one stage, and how far through the flow that stage is (ProgressBucketOut). */
export const progressBucketSchema = loanTotalsSchema.extend({
  stage: loanStageSchema,
  stage_label: z.string(),
  /** Percent to completion: APPLICATION 0, VERIFICATION 25, ASSESSMENT 50, APPROVAL 75, OFFER 100. */
  percent: z.number().int(),
})

/** One active application and how far it is to completion (LoanProgressOut). */
export const loanProgressSchema = z.object({
  id: z.string(),
  reference: z.string(),
  applicant_name: z.string(),
  stage: loanStageSchema,
  stage_label: z.string(),
  /** Percent to completion (the OFFER stage). */
  percent: z.number().int(),
  /** Naira, as a decimal string. */
  amount: z.string(),
  /** ISO date-time. */
  created_at: z.string(),
})

/** GET /reports/loan-progress/: the summary of every active application, and one page of them, newest first. */
export const loanProgressPageSchema = z.object({
  ...pageFields,
  summary: z.object({
    /** Active applications. */
    count: z.number().int(),
    /** Percent, as a decimal string, e.g. "47.22"; null when there are none. */
    average_percent: z.string().nullable(),
    by_percent: z.array(progressBucketSchema),
  }),
  results: z.array(loanProgressSchema),
})

/** GET /reports/loan-progress/ */
export const loanProgressResponseSchema = z.object({ ...responseFields, data: loanProgressPageSchema })

/** GET /reports/loan-progress/ query parameters. */
export const loanProgressParamsSchema = z.object({
  page: z.number().int().positive().optional(),
  page_size: z.number().int().positive().max(100).optional(),
})

/**
 * How long applications took to be sent on from one stage (StageDurationOut), measured from when they entered it
 * (created, advanced or returned into it) to the advance.
 */
export const stageDurationSchema = z.object({
  stage: loanStageSchema,
  stage_label: z.string(),
  next_stage: loanStageSchema,
  /** Advances out of this stage measured. */
  advanced_count: z.number().int(),
  /** Days, as a decimal string with two places; null until one was advanced. */
  average_days: z.string().nullable(),
  /** Days, as a decimal string with two places; null until one was advanced. */
  median_days: z.string().nullable(),
})

/** GET /reports/stage-durations/ */
export const stageDurationsResponseSchema = z.object({ ...responseFields, data: z.array(stageDurationSchema) })

/** Cancelled applications for one reason (CancellationCategoryOut). */
export const cancellationCategorySchema = loanTotalsSchema.extend({
  /** The `category` the cancel API takes. */
  category: z.string(),
  label: z.string(),
  explanation: z.string(),
})

/** GET /reports/cancellations/: cancelled applications in total and by reason (CancellationReportOut). */
export const cancellationReportSchema = z.object({
  cancelled: loanTotalsSchema,
  by_category: z.array(cancellationCategorySchema),
  /** Cancelled before reasons were recorded. */
  uncategorised: loanTotalsSchema,
})

/** GET /reports/cancellations/ */
export const cancellationReportResponseSchema = z.object({ ...responseFields, data: cancellationReportSchema })
