import { z } from "zod"
import { pageFields, responseFields } from "../common/response.schema"
import { auditFields } from "../common/summary.schema"

/** A business sector as the API returns it (SectorOut), e.g. "Trade". Types of work sit under it. */
export const sectorSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** Empty when none was given. */
  description: z.string(),
  /** Inactive sectors take no new applications. */
  is_active: z.boolean(),
  ...auditFields,
})

/** GET /sectors/ query parameters. */
export const sectorListParamsSchema = z.object({
  page: z.number().int().positive().optional(),
  page_size: z.number().int().positive().max(100).optional(),
  search: z.string().optional(),
  is_active: z.boolean().optional(),
})

/** POST and PUT /sectors/ (SectorInRequest). */
export const sectorInputSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  is_active: z.boolean().optional(),
})

/** PATCH /sectors/{id}/: any of the fields. */
export const sectorPatchSchema = sectorInputSchema.partial()

/** GET /sectors/: one page of sectors, by name. */
export const sectorPageSchema = z.object({ ...pageFields, results: z.array(sectorSchema) })

/** GET, POST, PUT and PATCH of one sector. */
export const sectorResponseSchema = z.object({ ...responseFields, data: sectorSchema })

/** GET /sectors/ */
export const sectorPageResponseSchema = z.object({ ...responseFields, data: sectorPageSchema })

/** DELETE /sectors/{id}/: no data. */
export const sectorDeleteResponseSchema = z.object({ ...responseFields, data: z.null().optional() })
