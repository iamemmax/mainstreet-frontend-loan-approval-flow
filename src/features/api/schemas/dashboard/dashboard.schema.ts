import { z } from "zod"
import { pageFields, responseFields } from "../common/response.schema"
import { loanListItemSchema, loanListParamsSchema, loanStageSchema, loanStatusSchema } from "../loans/loans.schema"

/**
 * How many applications and what they add up to (LoanTotalsOut). The figures cover the applications the caller may
 * view: a relationship officer's own, every other role's all.
 */
export const loanTotalsSchema = z.object({
  count: z.number().int().nonnegative(),
  /** Naira, as a decimal string, e.g. "61250000.00". */
  total_amount: z.string(),
})

/** Every application, by status, the active ones by stage, and the counter offers made on them (LoanOverviewOut). */
export const dashboardOverviewSchema = z.object({
  loans: loanTotalsSchema,
  by_status: z.array(loanTotalsSchema.extend({ status: loanStatusSchema, status_label: z.string() })),
  /** Every stage in flow order, zeros included. Active applications only. */
  by_stage: z.array(loanTotalsSchema.extend({ stage: loanStageSchema, stage_label: z.string() })),
  counter_offers: z.object({
    /** Every counter offer made, deleted ones excepted. */
    total: z.number().int(),
    pending: z.number().int(),
    accepted: z.number().int(),
    rejected: z.number().int(),
    cancelled: z.number().int(),
  }),
})

/** GET /dashboard/overview/ */
export const dashboardOverviewResponseSchema = z.object({ ...responseFields, data: dashboardOverviewSchema })

/** The caller's work at their role's stage (MyWorkOut). Roles outside the approval chain get no stages and zeros. */
export const myWorkSchema = z.object({
  stages: z.array(z.object({ stage: loanStageSchema, stage_label: z.string() })),
  /** Active applications at the caller's stage now. */
  awaiting: loanTotalsSchema,
  /** Those of `awaiting` whose last move was a return to the stage. */
  returned: loanTotalsSchema,
  /** Applications the caller moved to the next stage, whatever happened since. */
  advanced: loanTotalsSchema,
})

/** GET /dashboard/my-work/ */
export const myWorkResponseSchema = z.object({ ...responseFields, data: myWorkSchema })

export const LOAN_INVOLVEMENTS = ["AWAITING", "BOOKED", "ACTED"] as const
export const loanInvolvementSchema = z.enum(LOAN_INVOLVEMENTS)

/**
 * An application the caller is involved in (MyLoanOut): the loan list's fields plus how they're involved. BOOKED:
 * they're its relationship officer. ACTED: anything of theirs is in its activity trail. AWAITING: active and at their
 * role's stage now.
 */
export const myLoanSchema = loanListItemSchema.extend({
  involvement: z.array(loanInvolvementSchema),
})

/** GET /dashboard/my-loans/ query parameters: the loan list's, plus involvement. */
export const myLoansParamsSchema = loanListParamsSchema.extend({
  involvement: z.array(loanInvolvementSchema).optional(),
})

/** GET /dashboard/my-loans/: one page, newest first. */
export const myLoansPageSchema = z.object({ ...pageFields, results: z.array(myLoanSchema) })

/** GET /dashboard/my-loans/ */
export const myLoansResponseSchema = z.object({ ...responseFields, data: myLoansPageSchema })
