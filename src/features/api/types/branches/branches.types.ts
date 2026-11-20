import type { z } from "zod"
import type { branchSummarySchema } from "../../schemas/common/summary.schema"
import type {
  branchDeleteResponseSchema,
  branchInputSchema,
  branchListParamsSchema,
  branchPageResponseSchema,
  branchPageSchema,
  branchPatchSchema,
  branchResponseSchema,
  branchSchema,
} from "../../schemas/branches/branches.schema"

export type BranchSummary = z.infer<typeof branchSummarySchema>
export type Branch = z.infer<typeof branchSchema>
export type BranchListParams = z.infer<typeof branchListParamsSchema>
export type BranchInput = z.infer<typeof branchInputSchema>
export type BranchPatch = z.infer<typeof branchPatchSchema>
export type BranchPage = z.infer<typeof branchPageSchema>

export type BranchResponse = z.infer<typeof branchResponseSchema>
export type BranchPageResponse = z.infer<typeof branchPageResponseSchema>
export type BranchDeleteResponse = z.infer<typeof branchDeleteResponseSchema>

/** What PUT /branches/{id}/ takes: which branch, and every editable field. */
export interface UpdateBranchInput {
  id: string
  input: BranchInput
}

/** What PATCH /branches/{id}/ takes: which branch, and the fields to change. */
export interface PatchBranchInput {
  id: string
  patch: BranchPatch
}
