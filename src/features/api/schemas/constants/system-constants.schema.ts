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
  /** Naira, as a decimal string: the smallest amount head retail sends straight to MCC. Stored, not yet used. */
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
