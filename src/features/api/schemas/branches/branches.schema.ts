import { z } from "zod"
import { pageFields, responseFields } from "../common/response.schema"
import { auditFields } from "../common/summary.schema"

/** A branch as the API returns it (BranchOut). */
export const branchSchema = z.object({
  id: z.string(),
  name: z.string(),
  /** Empty when none was given. */
  address: z.string(),
  /** Inactive branches take no new applications or users. */
  is_active: z.boolean(),
  ...auditFields,
})

/** GET /branches/ query parameters. */
export const branchListParamsSchema = z.object({
  page: z.number().int().positive().optional(),
  page_size: z.number().int().positive().max(100).optional(),
  search: z.string().optional(),
  is_active: z.boolean().optional(),
})

/** POST and PUT /branches/ (BranchInRequest). */
export const branchInputSchema = z.object({
  name: z.string(),
  address: z.string().optional(),
  is_active: z.boolean().optional(),
})

/** PATCH /branches/{id}/: any of the fields. */
export const branchPatchSchema = branchInputSchema.partial()

/** GET /branches/: one page of branches, by name. */
export const branchPageSchema = z.object({ ...pageFields, results: z.array(branchSchema) })

/** GET, POST, PUT and PATCH of one branch. */
export const branchResponseSchema = z.object({ ...responseFields, data: branchSchema })

/** GET /branches/ */
export const branchPageResponseSchema = z.object({ ...responseFields, data: branchPageSchema })

/** DELETE /branches/{id}/: no data. */
export const branchDeleteResponseSchema = z.object({ ...responseFields, data: z.null().optional() })
