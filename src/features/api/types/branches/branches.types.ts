import type { z } from "zod"
import type { branchSummarySchema } from "../../schemas/common/summary.schema"
import type {
  branchPageResponseSchema,
  branchPageSchema,
  branchResponseSchema,
  branchSchema,
} from "../../schemas/branches/branches.schema"
import type { EmptyResponse } from "../common/response.types"

export type BranchSummary = z.infer<typeof branchSummarySchema>

export type Branch = z.infer<typeof branchSchema>

/** GET /branches/ query parameters. */
export interface BranchListParams {
  page?: number
  /** At most 100. */
  page_size?: number
  search?: string
  is_active?: boolean
  /** A region's id: only its branches. */
  region?: string
}

/** POST and PUT /branches/ (BranchInRequest). */
export interface BranchInput {
  name: string
  /** The region the branch is in. */
  region_id: string
  address?: string
  is_active?: boolean
}

/** PATCH /branches/{id}/: any of the fields. */
export type BranchPatch = Partial<BranchInput>

export type BranchPage = z.infer<typeof branchPageSchema>

export type BranchResponse = z.infer<typeof branchResponseSchema>

export type BranchPageResponse = z.infer<typeof branchPageResponseSchema>

/** DELETE /branches/{id}/: no data. */
export type BranchDeleteResponse = EmptyResponse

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
