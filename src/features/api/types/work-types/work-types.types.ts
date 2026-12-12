import type { z } from "zod"
import type {
  workTypePageResponseSchema,
  workTypePageSchema,
  workTypeResponseSchema,
  workTypeSchema,
} from "../../schemas/work-types/work-types.schema"
import type { EmptyResponse } from "../common/response.types"

export type WorkType = z.infer<typeof workTypeSchema>

/** GET /work-types/ query parameters. */
export interface WorkTypeListParams {
  page?: number
  /** At most 100. */
  page_size?: number
  search?: string
  /** Sector ids. */
  sector?: string[]
  is_active?: boolean
}

/** POST and PUT /work-types/ (WorkTypeInRequest). */
export interface WorkTypeInput {
  sector_id: string
  name: string
  description?: string
  is_active?: boolean
}

/** PATCH /work-types/{id}/: any of the fields. */
export type WorkTypePatch = Partial<WorkTypeInput>

export type WorkTypePage = z.infer<typeof workTypePageSchema>

export type WorkTypeResponse = z.infer<typeof workTypeResponseSchema>

export type WorkTypePageResponse = z.infer<typeof workTypePageResponseSchema>

/** DELETE /work-types/{id}/: no data. */
export type WorkTypeDeleteResponse = EmptyResponse

/** What PUT /work-types/{id}/ takes: which type of work, and every editable field. */
export interface UpdateWorkTypeInput {
  id: string
  input: WorkTypeInput
}

/** What PATCH /work-types/{id}/ takes: which type of work, and the fields to change. */
export interface PatchWorkTypeInput {
  id: string
  patch: WorkTypePatch
}
