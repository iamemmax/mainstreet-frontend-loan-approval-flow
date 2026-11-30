import { useMutation, useQueryClient } from "@tanstack/react-query"

import { adminAxios } from "@/lib/axios"
import { loanVoteInputSchema, loanVoteResponseSchema } from "@/features/api/schemas/loans/loan-votes.schema"
import type { LoanVote, LoanVoteInput, LoanVoteResponse } from "@/features/api/types/loans/loan-votes.types"
import { onVotesChanged } from "./on-votes-changed"

/**
 * POST /api/v1/loans/{id}/votes/: the signed-in final approval user's vote, APPROVE or DECLINE. Only at APPROVAL;
 * 409 if they've already voted (change it instead), at any other stage, or once cancelled. Votes don't move the loan.
 */
export async function castLoanVoteRequest({ id, input }: { id: string; input: LoanVoteInput }): Promise<LoanVote> {
  const body = loanVoteInputSchema.parse(input)
  const { data } = await adminAxios.post<LoanVoteResponse>(`/api/v1/loans/${id}/votes/`, body)
  return loanVoteResponseSchema.parse(data).data
}

/** Casts a vote and refreshes the tally. Failures go to the error modal. */
export function useCastLoanVote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: castLoanVoteRequest,
    onSuccess: (_vote, { id }) => onVotesChanged(queryClient, id),
  })
}
