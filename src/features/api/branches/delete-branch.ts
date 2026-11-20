import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { useOnBranchChanged } from "@/features/api/branches/on-branch-changed"
import type { BranchDeleteResponse } from "@/features/api/types/branches/branches.types"

/** DELETE /api/v1/branches/{id}/: a soft delete; it disappears everywhere but its history is kept. It can't be deleted while users work from it (409): switch it off instead. */
export async function deleteBranchRequest(id: string): Promise<void> {
  await adminAxios.delete<BranchDeleteResponse>(`/api/v1/branches/${id}/`)
}

/** Deletes a branch. The confirm dialog shows a failure itself. */
export function useDeleteBranch() {
  const onChanged = useOnBranchChanged()
  return useMutation({
    mutationFn: deleteBranchRequest,
    meta: { handlesOwnErrors: true },
    onSuccess: onChanged,
  })
}
