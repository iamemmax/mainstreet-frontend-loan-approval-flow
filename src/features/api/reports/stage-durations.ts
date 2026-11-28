import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { stageDurationsResponseSchema } from "@/features/api/schemas/reports/reports.schema"
import type { StageDuration, StageDurationsResponse } from "@/features/api/types/reports/reports.types"

/**
 * GET /api/v1/reports/stage-durations/: for each stage that sends applications on, the average and median days they
 * spent there before being advanced, over every advance.
 */
export async function fetchStageDurationsRequest(): Promise<StageDuration[]> {
  const { data } = await adminAxios.get<StageDurationsResponse>("/api/v1/reports/stage-durations/")
  return stageDurationsResponseSchema.parse(data).data
}

/** Time spent at each stage. A failed load shows on the report card itself, with a retry. */
export function useStageDurations() {
  return useQuery({
    queryKey: QUERY_KEYS.FETCH_REPORT_STAGE_DURATIONS,
    queryFn: fetchStageDurationsRequest,
    staleTime: 2 * 60_000,
  })
}
