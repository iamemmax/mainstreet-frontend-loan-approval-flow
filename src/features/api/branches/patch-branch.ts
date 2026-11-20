import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnBranchChanged } from "@/features/api/branches/on-branch-changed"
import { branchResponseSchema } from "@/features/api/schemas/branches/branches.schema"
import type { Branch, BranchResponse, PatchBranchInput } from "@/features/api/types/branches/branches.types"

/** PATCH /api/v1/branches/{id}/: only the fields sent, e.g. `{ is_active: false }`. */
export async function patchBranchRequest({ id, patch }: PatchBranchInput): Promise<Branch> {
  const { data } = await adminAxios.patch<BranchResponse>(`/api/v1/branches/${id}/`, patch)
  return branchResponseSchema.parse(data).data
}

/** Changes some fields of a branch, e.g. switching it on or off. Failures go to the error modal. */
export function usePatchBranch() {
  const onChanged = useOnBranchChanged()
  return useMutation({
    mutationFn: patchBranchRequest,
    onSuccess: onChanged,
  })
}
