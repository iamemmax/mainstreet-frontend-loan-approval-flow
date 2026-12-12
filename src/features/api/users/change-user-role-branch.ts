import { useMutation } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { staffUserResponseSchema } from "@/features/api/schemas/users/users.schema"
import type { StaffUser, StaffUserResponse, UserRoleBranchRequest } from "@/features/api/types/users/users.types"
import { useOnUserChanged } from "./on-user-changed"

/**
 * PUT /api/v1/users/{id}/branch/: changes a user's role, their branch, or both; what isn't sent stays. Their region
 * follows the branch. 400 when the role is already taken (one branch manager, branch supervisor, team lead and head
 * SME per branch, one head retail per region). Loans they hold stay theirs. Administrators only.
 */
export async function changeUserRoleBranchRequest({ id, input }: UserRoleBranchRequest): Promise<StaffUser> {
  const { data } = await adminAxios.put<StaffUserResponse>(`/api/v1/users/${id}/branch/`, input)
  return staffUserResponseSchema.parse(data).data
}

/** Changes a user's role or branch. Failures, e.g. a role already taken at that branch, go to the error modal. */
export function useChangeUserRoleBranch() {
  const onChanged = useOnUserChanged()
  return useMutation({ mutationFn: changeUserRoleBranchRequest, onSuccess: onChanged })
}
