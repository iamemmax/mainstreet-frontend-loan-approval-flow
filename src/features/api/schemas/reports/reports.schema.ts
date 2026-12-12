import { z } from "zod"
import { pageFields, responseFields } from "../common/response.schema"
import { loanTotalsSchema } from "../dashboard/dashboard.schema"
import { loanProductCategorySchema } from "../loan-products/loan-products.schema"
import { loanStageSchema } from "../loans/loans.schema"

/**
 * Reports cover the applications the caller may view: a relationship officer's own, every other role's all. Amounts
 * are naira as decimal strings; deleted applications never count.
 */

/** Active applications at one stage, and how far through the flow that stage is (ProgressBucketOut). */
export const progressBucketSchema = loanTotalsSchema.extend({
  stage: loanStageSchema,
  stage_label: z.string(),
  /** The flow the stage is counted in: each flow lists its own stages, so the shared ones appear once in each. */
  category: loanProductCategorySchema,
  /** How far through its flow the stage is, MCC being 100: retail goes 0, 20, 40, 60, 80; SME 0, 25, 50, 75. */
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

/**
 * How long applications took to be sent on from one stage (StageDurationOut), measured from when they entered it
 * (created, advanced or returned into it) to the advance.
 */
export const stageDurationSchema = z.object({
  stage: loanStageSchema,
  stage_label: z.string(),
  /** Where applications go from here: one stage, or one per category (from the relationship officer: the branch
   * manager for retail, the team lead for SME). Empty at MCC. */
  next_stages: z.array(loanStageSchema),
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
