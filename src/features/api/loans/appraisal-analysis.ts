import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { appraisalAnalysisResponseSchema } from "@/features/api/schemas/loans/appraisal-analysis.schema"
import type { AppraisalAnalysis, AppraisalAnalysisResponse } from "@/features/api/types/loans/appraisal-analysis.types"

/**
 * GET /api/v1/loans/{id}/appraisal-analysis/: everything the appraisal shows. What the credit analyst entered (the
 * appraisal inputs, credit history here and elsewhere, bank turnover versions, collaterals' forced-sale values), then
 * what the system works out from it: the figures, and each credit parameter against its threshold.
 */
export async function fetchAppraisalAnalysisRequest(id: string): Promise<AppraisalAnalysis> {
  const { data } = await adminAxios.get<AppraisalAnalysisResponse>(`/api/v1/loans/${id}/appraisal-analysis/`)
  return appraisalAnalysisResponseSchema.parse(data).data
}

/** An application's appraisal analysis. A failed load shows on the tab itself, with a retry. */
export function useAppraisalAnalysis(id: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_APPRAISAL_ANALYSIS, id],
    queryFn: () => fetchAppraisalAnalysisRequest(id),
    staleTime: 60_000,
  })
}
