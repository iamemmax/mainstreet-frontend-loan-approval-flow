import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { cancellationReportResponseSchema } from "@/features/api/schemas/reports/reports.schema"
import type { CancellationReport, CancellationReportResponse } from "@/features/api/types/reports/reports.types"

/**
 * GET /api/v1/reports/cancellations/: cancelled applications in total and by reason, each reason with the
 * explanation the cancel form shows.
 */
export async function fetchCancellationReportRequest(): Promise<CancellationReport> {
  const { data } = await adminAxios.get<CancellationReportResponse>("/api/v1/reports/cancellations/")
  return cancellationReportResponseSchema.parse(data).data
}

/** Why applications were cancelled. A failed load shows on the report card itself, with a retry. */
export function useCancellationReport() {
  return useQuery({
    queryKey: QUERY_KEYS.FETCH_REPORT_CANCELLATIONS,
    queryFn: fetchCancellationReportRequest,
    staleTime: 2 * 60_000,
  })
}
