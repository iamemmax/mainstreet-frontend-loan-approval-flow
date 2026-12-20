import type { z } from "zod"
import type {
  systemConstantsResponseSchema,
  systemConstantsSchema,
} from "../../schemas/constants/system-constants.schema"

export type SystemConstants = z.infer<typeof systemConstantsSchema>

export type SystemConstantsResponse = z.infer<typeof systemConstantsResponseSchema>

/** PATCH /constants/: only the constants that change. An empty email goes back to emailing each user. */
export interface SystemConstantsPatch {
  credit_analyst_general_mail?: string
  mcc_general_mail?: string
  bcc_general_mail?: string
  credit_admin_general_mail?: string
  /** Naira, as a decimal string; null clears it. */
  head_retail_loan_assessment_amount?: string | null
}
