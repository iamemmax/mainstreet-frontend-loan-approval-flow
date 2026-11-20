import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnBranchChanged } from "@/features/api/branches/on-branch-changed"
import { branchResponseSchema } from "@/features/api/schemas/branches/branches.schema"
import type { Branch, BranchResponse, UpdateBranchInput } from "@/features/api/types/branches/branches.types"

/** PUT /api/v1/branches/{id}/: replaces every editable field. System administrators only. */
export async function updateBranchRequest({ id, input }: UpdateBranchInput): Promise<Branch> {
  const { data } = await adminAxios.put<BranchResponse>(`/api/v1/branches/${id}/`, input)
  return branchResponseSchema.parse(data).data
}

/** Saves every field of a branch. Failures, field errors included, go to the error modal. */
export function useUpdateBranch() {
  const onChanged = useOnBranchChanged()
  return useMutation({
    mutationFn: updateBranchRequest,
    onSuccess: onChanged,
  })
}
