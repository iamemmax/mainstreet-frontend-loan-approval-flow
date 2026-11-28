import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { myWorkResponseSchema } from "@/features/api/schemas/dashboard/dashboard.schema"
import type { MyWork, MyWorkResponse } from "@/features/api/types/dashboard/dashboard.types"

/**
 * GET /api/v1/dashboard/my-work/: the caller's work at their role's stage: waiting for them, returned to them, and
 * sent on by them. Roles outside the approval chain get no stages and zeros.
 */
export async function fetchMyWorkRequest(): Promise<MyWork> {
  const { data } = await adminAxios.get<MyWorkResponse>("/api/v1/dashboard/my-work/")
  return myWorkResponseSchema.parse(data).data
}

/** The signed-in person's own work. A failed load shows on the dashboard itself, with a retry. */
export function useMyWork() {
  return useQuery({
    queryKey: QUERY_KEYS.FETCH_DASHBOARD_MY_WORK,
    queryFn: fetchMyWorkRequest,
    staleTime: 60_000,
  })
}
