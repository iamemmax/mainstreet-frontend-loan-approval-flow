import { z } from "zod"
import { responseFields } from "../common/response.schema"
import { userSummarySchema } from "../common/summary.schema"

export const VOTE_DECISIONS = ["APPROVE", "DECLINE"] as const
export const voteDecisionSchema = z.enum(VOTE_DECISIONS)

/** One final approval user's vote (LoanVoteOut). Each votes once and may change it while the loan is at APPROVAL. */
export const loanVoteSchema = z.object({
  id: z.string(),
  voter: userSummarySchema,
  decision: voteDecisionSchema,
  decision_label: z.string(),
  /** Why, if the voter said. */
  comment: z.string(),
  /** ISO date-time the vote was cast. */
  created_at: z.string(),
  /** ISO date-time it was last changed; equals `created_at` until then. */
  updated_at: z.string(),
})

/** The count so far (VoteTallyOut). */
export const voteTallySchema = z.object({
  approve: z.number().int(),
  decline: z.number().int(),
  /** Votes cast. */
  total: z.number().int(),
  /** Active final approval users, who can vote. */
  voters: z.number().int(),
})

/** GET /loans/{id}/votes/ (LoanVotesOut): votes oldest first, with the tally. */
export const loanVotesSchema = z.object({ tally: voteTallySchema, votes: z.array(loanVoteSchema) })

export const loanVoteListResponseSchema = z.object({ ...responseFields, data: loanVotesSchema })

/** POST /loans/{id}/votes/ and PUT /loans/{id}/votes/{vote_id}/ */
export const loanVoteResponseSchema = z.object({ ...responseFields, data: loanVoteSchema })

/** The vote form and request body (LoanVoteIn). */
export const loanVoteInputSchema = z.object({
  decision: z.enum(VOTE_DECISIONS, { error: "Choose approve or decline" }),
  comment: z.string().trim().max(2000, "Keep it under 2,000 characters"),
})
