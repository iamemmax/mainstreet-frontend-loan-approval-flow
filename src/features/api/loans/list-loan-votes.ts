import { useQuery } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { QUERY_KEYS } from "@/features/api/query-keys"
import { loanVoteListResponseSchema } from "@/features/api/schemas/loans/loan-votes.schema"
import type { LoanVoteListResponse, LoanVotes } from "@/features/api/types/loans/loan-votes.types"

/**
 * GET /api/v1/loans/{id}/votes/: the final approval votes, oldest first, with the tally. Every staff role can read
 * them; relationship officers only on applications they booked (403 otherwise).
 */
export async function fetchLoanVotesRequest(loanId: string): Promise<LoanVotes> {
  const { data } = await adminAxios.get<LoanVoteListResponse>(`/api/v1/loans/${loanId}/votes/`)
  return loanVoteListResponseSchema.parse(data).data
}

/** An application's final approval votes. A failed load shows on the page itself, with a retry. */
export function useLoanVotes(loanId: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.FETCH_LOAN_VOTES, loanId],
    queryFn: () => fetchLoanVotesRequest(loanId),
    // Other approvers vote at the same time, so keep it fresh.
    staleTime: 30_000,
  })
}
