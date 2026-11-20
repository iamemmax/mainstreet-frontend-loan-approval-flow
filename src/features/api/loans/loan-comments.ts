import { useQuery } from "@tanstack/react-query"

import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanCommentListSchema } from "@/features/api/schemas/loans/loan-review.schema"
import type { LoanComment } from "@/features/api/types/loans/loan-review.types"
import { listLoanComments } from "@/mocks/handlers/loan-review"
import { mockRequest } from "@/mocks/transport"

// Real backend: adminAxios.get(`/api/v1/loans/${id}/comments/`), parsed with loanCommentListSchema
/** The comments staff left on an application, oldest first. */
export function fetchLoanCommentsRequest(id: string): Promise<LoanComment[]> {
  return mockRequest(loanCommentListSchema, ({ store }) => listLoanComments(store, id))
}

/** An application's comments. Refreshed often, as several people work on one application. */
export function useLoanComments(id: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_COMMENTS, id],
    queryFn: () => fetchLoanCommentsRequest(id),
    staleTime: 30_000,
  })
}
