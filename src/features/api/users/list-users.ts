import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { staffUserPageResponseSchema } from "@/features/api/schemas/users/users.schema"
import { cleanParams, REPEAT_LISTS } from "@/features/api/shared/params"
import type { StaffUserPage, StaffUserPageResponse, UserListParams } from "@/features/api/types/users/users.types"
import { QUERY_KEYS } from "@/features/api/query-keys"

/** GET /api/v1/users/: every staff user, newest first. System administrators only. */
export async function fetchUsersRequest(params: UserListParams): Promise<StaffUserPage> {
  const { data } = await adminAxios.get<StaffUserPageResponse>("/api/v1/users/", {
    params: cleanParams(params),
    paramsSerializer: REPEAT_LISTS,
  })
  return staffUserPageResponseSchema.parse(data).data
}

/** One page of staff users. Keeps the last page on screen while the next loads. */
export function useStaffUsers(params: UserListParams) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_USERS, params],
    queryFn: () => fetchUsersRequest(params),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  })
}
