import { z } from "zod"
import { pageFields, responseFields } from "../common/response.schema"
import { auditFields, regionSummarySchema } from "../common/summary.schema"

/** A branch as the API returns it (BranchOut). */
export const branchSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** The region it's in. Read leniently, as branches made before regions came in may have none. */
  region: regionSummarySchema.nullable().default(null),
  /** Empty when none was given. */
  address: z.string(),
  /** Inactive branches take no new applications or users. */
  is_active: z.boolean(),
  ...auditFields,
})

/** GET /branches/: one page of branches, by name. */
export const branchPageSchema = z.object({ ...pageFields, results: z.array(branchSchema) })

/** GET, POST, PUT and PATCH of one branch. */
export const branchResponseSchema = z.object({ ...responseFields, data: branchSchema })

/** GET /branches/ */
export const branchPageResponseSchema = z.object({ ...responseFields, data: branchPageSchema })
