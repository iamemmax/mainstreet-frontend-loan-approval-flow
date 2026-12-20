import { z } from "zod"
import { responseFields } from "../common/response.schema"
import { userSummarySchema } from "../common/summary.schema"

/** The bank's one set of system constants (SystemConstantsOut). */
export const systemConstantsSchema = z.object({
  /** Emailed instead of each credit analyst when an application reaches or returns to their stage; empty for each. */
  credit_analyst_general_mail: z.string(),
  /** Emailed instead of each MCC member; empty for each. */
  mcc_general_mail: z.string(),
  /** Emailed instead of each BCC member; empty for each. */
  bcc_general_mail: z.string(),
  /**
   * Emailed instead of each credit admin when MCC or BCC gives the final approval; empty for each. Read leniently
   * while older API builds leave it out.
   */
  credit_admin_general_mail: z.string().default(""),
  /** Naira, as a decimal string: retail applications of at most this go from head retail straight to MCC. */
  head_retail_loan_assessment_amount: z.string().nullable(),
  /** What each constant is for, by field name. */
  explanations: z.record(z.string(), z.string()),
  /** The system administrator who last changed them. */
  updated_by: userSummarySchema.nullable(),
  /** ISO date-time. */
  updated_at: z.string(),
})

/** GET, PATCH /constants/ */
export const systemConstantsResponseSchema = z.object({ ...responseFields, data: systemConstantsSchema })
