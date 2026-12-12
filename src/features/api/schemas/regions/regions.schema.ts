import { z } from "zod"
import { pageFields, responseFields } from "../common/response.schema"
import { auditFields, userSummarySchema } from "../common/summary.schema"

/** A region as the API returns it (RegionOut): a group of branches. */
export const regionSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** Generated from the name when created, e.g. RGN-LAG. Never changes and is never reused. */
  code: z.string(),
  /** Empty when none was given. */
  description: z.string(),
  /**
   * The region's head retail; null until one is set. It can't be sent: a user created with the HEAD_RETAIL role at,
   * or moved to, one of the region's branches becomes it, and a region has at most one.
   */
  head_retail: userSummarySchema.nullable().default(null),
  /** Live branches in the region. A region with branches can't be deleted. */
  branch_count: z.number().int(),
  ...auditFields,
})

/** GET /regions/: one page of regions, by name. */
export const regionPageSchema = z.object({ ...pageFields, results: z.array(regionSchema) })

/** GET, POST and PUT of one region. */
export const regionResponseSchema = z.object({ ...responseFields, data: regionSchema })

/** GET /regions/ */
export const regionPageResponseSchema = z.object({ ...responseFields, data: regionPageSchema })
