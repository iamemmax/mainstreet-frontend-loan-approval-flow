import type { z } from "zod"
import type { regionSummarySchema } from "../../schemas/common/summary.schema"
import type {
  regionPageResponseSchema,
  regionPageSchema,
  regionResponseSchema,
  regionSchema,
} from "../../schemas/regions/regions.schema"
import type { EmptyResponse } from "../common/response.types"

export type RegionSummary = z.infer<typeof regionSummarySchema>

export type Region = z.infer<typeof regionSchema>

/** GET /regions/ query parameters. */
export interface RegionListParams {
  page?: number
  /** At most 100. */
  page_size?: number
  search?: string
}

/** POST and PUT /regions/ (RegionInRequest). The code is generated, so it's never sent. */
export interface RegionInput {
  name: string
  description?: string
}

export type RegionPage = z.infer<typeof regionPageSchema>

export type RegionResponse = z.infer<typeof regionResponseSchema>

export type RegionPageResponse = z.infer<typeof regionPageResponseSchema>

/** DELETE /regions/{id}/: no data. */
export type RegionDeleteResponse = EmptyResponse

/** What PUT /regions/{id}/ takes: which region, and every editable field. */
export interface UpdateRegionInput {
  id: string
  input: RegionInput
}
