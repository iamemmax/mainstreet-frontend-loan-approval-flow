import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnBranchChanged } from "@/features/api/branches/on-branch-changed"
import { branchResponseSchema } from "@/features/api/schemas/branches/branches.schema"
import type { Branch, BranchInput, BranchResponse } from "@/features/api/types/branches/branches.types"

/** POST /api/v1/branches/: the name must be unique. System administrators only. */
export async function createBranchRequest(input: BranchInput): Promise<Branch> {
  const { data } = await adminAxios.post<BranchResponse>("/api/v1/branches/", input)
  return branchResponseSchema.parse(data).data
}

/** Creates a branch. Failures, e.g. a duplicate name, go to the error modal. */
export function useCreateBranch() {
  const onChanged = useOnBranchChanged()
  return useMutation({
    mutationFn: createBranchRequest,
    onSuccess: onChanged,
  })
}
