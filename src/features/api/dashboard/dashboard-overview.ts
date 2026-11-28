import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { dashboardOverviewResponseSchema } from "@/features/api/schemas/dashboard/dashboard.schema"
import type { DashboardOverview, DashboardOverviewResponse } from "@/features/api/types/dashboard/dashboard.types"

/**
 * GET /api/v1/dashboard/overview/: every application by status, the active ones by stage, and the counter offers
 * made on them. Relationship officers get figures for the applications they booked; every other role, all of them.
 */
export async function fetchDashboardOverviewRequest(): Promise<DashboardOverview> {
  const { data } = await adminAxios.get<DashboardOverviewResponse>("/api/v1/dashboard/overview/")
  return dashboardOverviewResponseSchema.parse(data).data
}

/** The book at a glance. A failed load shows on the dashboard itself, with a retry. */
export function useDashboardOverview() {
  return useQuery({
    queryKey: QUERY_KEYS.FETCH_DASHBOARD_OVERVIEW,
    queryFn: fetchDashboardOverviewRequest,
    staleTime: 60_000,
  })
}
