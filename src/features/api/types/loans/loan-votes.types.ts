import type { z } from "zod"
import type {
  loanVoteInputSchema,
  loanVoteListResponseSchema,
  loanVoteResponseSchema,
  loanVoteSchema,
  loanVotesSchema,
  voteDecisionSchema,
  voteTallySchema,
} from "../../schemas/loans/loan-votes.schema"

export type VoteDecision = z.infer<typeof voteDecisionSchema>

export type LoanVote = z.infer<typeof loanVoteSchema>

export type VoteTally = z.infer<typeof voteTallySchema>

export type LoanVotes = z.infer<typeof loanVotesSchema>

export type LoanVoteListResponse = z.infer<typeof loanVoteListResponseSchema>

export type LoanVoteResponse = z.infer<typeof loanVoteResponseSchema>

export type LoanVoteInput = z.infer<typeof loanVoteInputSchema>
