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

/** GET /work-types/ query parameters. */
export const workTypeListParamsSchema = z.object({
  page: z.number().int().positive().optional(),
  page_size: z.number().int().positive().max(100).optional(),
  search: z.string().optional(),
  /** Sector ids. */
  sector: z.array(z.string()).optional(),
  is_active: z.boolean().optional(),
})

/** POST and PUT /work-types/ (WorkTypeInRequest). */
export const workTypeInputSchema = z.object({
  sector_id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  is_active: z.boolean().optional(),
})

/** PATCH /work-types/{id}/: any of the fields. */
export const workTypePatchSchema = workTypeInputSchema.partial()

/** GET /work-types/: one page, by sector then name. */
export const workTypePageSchema = z.object({ ...pageFields, results: z.array(workTypeSchema) })

/** GET, POST, PUT and PATCH of one type of work. */
export const workTypeResponseSchema = z.object({ ...responseFields, data: workTypeSchema })

/** GET /work-types/ */
export const workTypePageResponseSchema = z.object({ ...responseFields, data: workTypePageSchema })

/** DELETE /work-types/{id}/: no data. */
export const workTypeDeleteResponseSchema = z.object({ ...responseFields, data: z.null().optional() })
