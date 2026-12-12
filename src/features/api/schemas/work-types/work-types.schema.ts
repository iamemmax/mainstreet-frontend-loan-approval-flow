import { z } from "zod"
import { pageFields, responseFields } from "../common/response.schema"
import { auditFields, recordSummarySchema } from "../common/summary.schema"

/** A type of work within a sector as the API returns it (WorkTypeOut), e.g. "Retail shop" under "Trade". */
export const workTypeSchema = z.object({
  id: z.string(),
  sector: recordSummarySchema,
  name: z.string(),
  /** Empty when none was given. */
  description: z.string(),
  /** Inactive types of work take no new applications. */
  is_active: z.boolean(),
  ...auditFields,
})

/** GET /work-types/: one page, by sector then name. */
export const workTypePageSchema = z.object({ ...pageFields, results: z.array(workTypeSchema) })

/** GET, POST, PUT and PATCH of one type of work. */
export const workTypeResponseSchema = z.object({ ...responseFields, data: workTypeSchema })

/** GET /work-types/ */
export const workTypePageResponseSchema = z.object({ ...responseFields, data: workTypePageSchema })
