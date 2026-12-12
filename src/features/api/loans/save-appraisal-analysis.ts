import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { appraisalAnalysisResponseSchema } from "@/features/api/schemas/loans/appraisal-analysis.schema"
import type {
  AppraisalAnalysis,
  AppraisalAnalysisResponse,
  SaveAppraisalAnalysisInput,
} from "@/features/api/types/loans/appraisal-analysis.types"

/**
 * PUT /api/v1/loans/{id}/appraisal-analysis/: saves the sections sent (a section left out stays as it is) and
 * recalculates the figures. Borrowing lists are sent whole: with `id` updated, without added, left out removed. Only
 * the credit analyst holding the application, at CREDIT_ANALYST: 403 for anyone else, 409 at another stage.
 */
export async function saveAppraisalAnalysisRequest({
  id,
  body,
}: SaveAppraisalAnalysisInput): Promise<AppraisalAnalysis> {
  const { data } = await adminAxios.put<AppraisalAnalysisResponse>(`/api/v1/loans/${id}/appraisal-analysis/`, body)
  return appraisalAnalysisResponseSchema.parse(data).data
}

/** Saves the appraisal and shows the recalculated figures straight away. Failures go to the error modal. */
export function useSaveAppraisalAnalysis() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveAppraisalAnalysisRequest,
    onSuccess: (analysis, { id }) => {
      queryClient.setQueryData([...QUERY_KEYS.FETCH_APPRAISAL_ANALYSIS, id], analysis)
      // The first save takes the application for this analyst, and every change is in the activity trail.
      void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN, id] })
      void queryClient.invalidateQueries({ queryKey: [...QUERY_KEYS.FETCH_LOAN_ACTIVITY, id] })
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DASHBOARD })
    },
  })
}
