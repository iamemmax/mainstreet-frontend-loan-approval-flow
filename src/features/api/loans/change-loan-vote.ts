import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { loanVoteInputSchema, loanVoteResponseSchema } from "@/features/api/schemas/loans/loan-votes.schema"
import type { LoanVote, LoanVoteInput, LoanVoteResponse } from "@/features/api/types/loans/loan-votes.types"
import { onVotesChanged } from "./on-votes-changed"

/**
 * PUT /api/v1/loans/{id}/votes/{vote_id}/: changes the signed-in user's own vote (403 for anyone else's), while the
 * application is at APPROVAL (409 otherwise). The change is in the activity trail.
 */
export async function changeLoanVoteRequest({
  id,
  voteId,
  input,
}: {
  id: string
  voteId: string
  input: LoanVoteInput
}): Promise<LoanVote> {
  const body = loanVoteInputSchema.parse(input)
  const { data } = await adminAxios.put<LoanVoteResponse>(`/api/v1/loans/${id}/votes/${voteId}/`, body)
  return loanVoteResponseSchema.parse(data).data
}

/** Changes a vote and refreshes the tally. Failures go to the error modal. */
export function useChangeLoanVote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: changeLoanVoteRequest,
    onSuccess: (_vote, { id }) => onVotesChanged(queryClient, id),
  })
}
