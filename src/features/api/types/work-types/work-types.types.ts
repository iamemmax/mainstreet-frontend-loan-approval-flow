import type { z } from "zod"
import type {
  workTypeDeleteResponseSchema,
  workTypeInputSchema,
  workTypeListParamsSchema,
  workTypePageResponseSchema,
  workTypePageSchema,
  workTypePatchSchema,
  workTypeResponseSchema,
  workTypeSchema,
} from "../../schemas/work-types/work-types.schema"

export type WorkType = z.infer<typeof workTypeSchema>
export type WorkTypeListParams = z.infer<typeof workTypeListParamsSchema>
export type WorkTypeInput = z.infer<typeof workTypeInputSchema>
export type WorkTypePatch = z.infer<typeof workTypePatchSchema>
export type WorkTypePage = z.infer<typeof workTypePageSchema>

export type WorkTypeResponse = z.infer<typeof workTypeResponseSchema>
export type WorkTypePageResponse = z.infer<typeof workTypePageResponseSchema>
export type WorkTypeDeleteResponse = z.infer<typeof workTypeDeleteResponseSchema>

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
