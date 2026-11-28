import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanProgressResponseSchema } from "@/features/api/schemas/reports/reports.schema"
import { cleanParams } from "@/features/api/shared/params"
import type {
  LoanProgressPage,
  LoanProgressParams,
  LoanProgressResponse,
} from "@/features/api/types/reports/reports.types"

/**
 * GET /api/v1/reports/loan-progress/: how far each active application is to the offer stage. `summary` counts them
 * by stage with the average; `results` is one page of applications, newest first.
 */
export async function fetchLoanProgressRequest(params: LoanProgressParams): Promise<LoanProgressPage> {
  const { data } = await adminAxios.get<LoanProgressResponse>("/api/v1/reports/loan-progress/", {
    params: cleanParams(params),
  })
  return loanProgressResponseSchema.parse(data).data
}

/** The progress report, one page at a time. Keeps the last page on screen while the next loads. */
export function useLoanProgress(params: LoanProgressParams) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_REPORT_LOAN_PROGRESS, params],
    queryFn: () => fetchLoanProgressRequest(params),
    staleTime: 2 * 60_000,
    placeholderData: keepPreviousData,
  })
}
