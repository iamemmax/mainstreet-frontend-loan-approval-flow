import type { z } from "zod"
import type {
  sectorPageResponseSchema,
  sectorPageSchema,
  sectorResponseSchema,
  sectorSchema,
} from "../../schemas/sectors/sectors.schema"
import type { EmptyResponse } from "../common/response.types"

export type Sector = z.infer<typeof sectorSchema>

/** GET /sectors/ query parameters. */
export interface SectorListParams {
  page?: number
  /** At most 100. */
  page_size?: number
  search?: string
  is_active?: boolean
}

/** POST and PUT /sectors/ (SectorInRequest). */
export interface SectorInput {
  name: string
  description?: string
  is_active?: boolean
}

/** PATCH /sectors/{id}/: any of the fields. */
export type SectorPatch = Partial<SectorInput>

export type SectorPage = z.infer<typeof sectorPageSchema>

export type SectorResponse = z.infer<typeof sectorResponseSchema>

export type SectorPageResponse = z.infer<typeof sectorPageResponseSchema>

/** DELETE /sectors/{id}/: no data. */
export type SectorDeleteResponse = EmptyResponse

/** What PUT /sectors/{id}/ takes: which sector, and every editable field. */
export interface UpdateSectorInput {
  id: string
  input: SectorInput
}

/** What PATCH /sectors/{id}/ takes: which sector, and the fields to change. */
export interface PatchSectorInput {
  id: string
  patch: SectorPatch
}
