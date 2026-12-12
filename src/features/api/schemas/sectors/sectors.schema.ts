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

/** GET /sectors/: one page of sectors, by name. */
export const sectorPageSchema = z.object({ ...pageFields, results: z.array(sectorSchema) })

/** GET, POST, PUT and PATCH of one sector. */
export const sectorResponseSchema = z.object({ ...responseFields, data: sectorSchema })

/** GET /sectors/ */
export const sectorPageResponseSchema = z.object({ ...responseFields, data: sectorPageSchema })
