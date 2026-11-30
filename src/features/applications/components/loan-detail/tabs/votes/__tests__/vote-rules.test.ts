import type { LoanVote, LoanVotes } from "@/features/api/types/loans/loan-votes.types"
import { myVote, stillToVote, stillToVoteLine, wasChanged } from "../vote-rules"

function vote(voterId: string, decision: LoanVote["decision"] = "APPROVE", updatedAt = "2026-11-28T10:00:00+01:00") {
  return {
    id: `vote-${voterId}`,
    voter: { id: voterId, email: "", first_name: "", last_name: "" },
    decision,
    decision_label: decision === "APPROVE" ? "Approve" : "Decline",
    comment: "",
    created_at: "2026-11-28T10:00:00+01:00",
    updated_at: updatedAt,
  }
}

function votesOf(cast: LoanVote[], voters: number): LoanVotes {
  const approve = cast.filter((one) => one.decision === "APPROVE").length
  return { tally: { approve, decline: cast.length - approve, total: cast.length, voters }, votes: cast }
}

describe("vote rules", () => {
  it("finds the signed-in user's own vote", () => {
    expect(myVote([vote("a"), vote("b")], "b")?.id).toBe("vote-b")
    expect(myVote([vote("a")], "b")).toBeNull()
  })

  it("counts who is left and whether that includes the user", () => {
    const votes = votesOf([vote("a")], 3)
    expect(stillToVote(votes, { id: "b", canVote: true })).toEqual({ count: 2, includesMe: true })
    expect(stillToVote(votes, { id: "a", canVote: true })).toEqual({ count: 2, includesMe: false })
    // Someone who can't vote is never one of those left.
    expect(stillToVote(votes, { id: "x", canVote: false })).toEqual({ count: 2, includesMe: false })
    expect(stillToVote(votesOf([vote("a"), vote("b")], 2), null)).toEqual({ count: 0, includesMe: false })
  })

  it("says who is left in plain words", () => {
    expect(stillToVoteLine({ count: 0, includesMe: false })).toBe("Everyone has voted")
    expect(stillToVoteLine({ count: 1, includesMe: true })).toBe("You haven't voted yet")
    expect(stillToVoteLine({ count: 2, includesMe: true })).toBe("You and 1 other haven't voted yet")
    expect(stillToVoteLine({ count: 3, includesMe: true })).toBe("You and 2 others haven't voted yet")
    expect(stillToVoteLine({ count: 1, includesMe: false })).toBe("1 final approver hasn't voted yet")
    expect(stillToVoteLine({ count: 4, includesMe: false })).toBe("4 final approvers haven't voted yet")
  })

  it("notices a changed vote", () => {
    expect(wasChanged(vote("a"))).toBe(false)
    expect(wasChanged(vote("a", "APPROVE", "2026-11-28T10:00:00.004+01:00"))).toBe(false)
    expect(wasChanged(vote("a", "DECLINE", "2026-11-28T11:00:00+01:00"))).toBe(true)
  })
})
