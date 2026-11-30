import type { LoanVote, LoanVotes } from "@/features/api/types/loans/loan-votes.types"

/** The signed-in user's own vote, if they've cast one. */
export function myVote(votes: readonly LoanVote[], userId: string | undefined): LoanVote | null {
  return votes.find((vote) => vote.voter.id === userId) ?? null
}

/**
 * Who hasn't voted yet, as far as the API says: how many, and whether the signed-in user is one of them. The API
 * gives the number of final approvers but not their names, so only the user themself can be named.
 */
export function stillToVote({ tally, votes }: LoanVotes, user: { id: string; canVote: boolean } | null) {
  const count = Math.max(tally.voters - tally.total, 0)
  const includesMe = user !== null && user.canVote && myVote(votes, user.id) === null && count > 0
  return { count, includesMe }
}

/** "You and 2 others haven't voted", "1 final approver hasn't voted", "Everyone has voted". */
export function stillToVoteLine({ count, includesMe }: { count: number; includesMe: boolean }): string {
  if (count === 0) return "Everyone has voted"
  if (includesMe && count === 1) return "You haven't voted yet"
  if (includesMe) return `You and ${count - 1} ${count - 1 === 1 ? "other" : "others"} haven't voted yet`
  if (count === 1) return "1 final approver hasn't voted yet"
  return `${count} final approvers haven't voted yet`
}

/** True when the vote was changed after it was cast. A minute's grace, since the two times are saved separately. */
export function wasChanged(vote: LoanVote): boolean {
  return Date.parse(vote.updated_at) - Date.parse(vote.created_at) > 60_000
}
