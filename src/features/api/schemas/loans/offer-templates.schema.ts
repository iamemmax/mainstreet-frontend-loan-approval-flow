import { z } from "zod"
import type { LoanOfferTemplate } from "../../types/loans/offer-templates.types"
import { responseFields } from "../common/response.schema"
import { userSummarySchema } from "../common/summary.schema"
import { fileOutSchema } from "../uploads/uploads.schema"

/** A file kept on an application as its offer letter (OfferTemplateOut), apart from its other documents. */
export const loanOfferTemplateSchema = z.object({
  id: z.string(),
  description: z.string(),
  file: fileOutSchema,
  created_by: userSummarySchema.nullable(),
  updated_by: userSummarySchema.nullable(),
  /** ISO date-time. */
  created_at: z.string(),
  updated_at: z.string(),
}) satisfies z.ZodType<LoanOfferTemplate>

/** GET /loans/{id}/offer-templates/: oldest first. */
export const loanOfferTemplateListResponseSchema = z.object({
  ...responseFields,
  data: z.array(loanOfferTemplateSchema),
})

/** POST /loans/{id}/offer-templates/: the ones added. */
export const loanOfferTemplateCreateResponseSchema = z.object({
  ...responseFields,
  data: z.array(loanOfferTemplateSchema),
})
