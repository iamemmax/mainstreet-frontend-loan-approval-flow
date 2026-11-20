import type { z } from "zod"
import type {
  sectorDeleteResponseSchema,
  sectorInputSchema,
  sectorListParamsSchema,
  sectorPageResponseSchema,
  sectorPageSchema,
  sectorPatchSchema,
  sectorResponseSchema,
  sectorSchema,
} from "../../schemas/sectors/sectors.schema"

export type Sector = z.infer<typeof sectorSchema>
export type SectorListParams = z.infer<typeof sectorListParamsSchema>
export type SectorInput = z.infer<typeof sectorInputSchema>
export type SectorPatch = z.infer<typeof sectorPatchSchema>
export type SectorPage = z.infer<typeof sectorPageSchema>

export type SectorResponse = z.infer<typeof sectorResponseSchema>
export type SectorPageResponse = z.infer<typeof sectorPageResponseSchema>
export type SectorDeleteResponse = z.infer<typeof sectorDeleteResponseSchema>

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
