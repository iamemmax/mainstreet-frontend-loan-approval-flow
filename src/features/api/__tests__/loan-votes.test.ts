import { castLoanVoteRequest } from "@/features/api/loans/cast-loan-vote"
import { changeLoanVoteRequest } from "@/features/api/loans/change-loan-vote"
import { fetchLoanVotesRequest } from "@/features/api/loans/list-loan-votes"
import { adminAxios } from "@/lib/axios"

jest.mock("@/lib/axios", () => ({ adminAxios: { get: jest.fn(), post: jest.fn(), put: jest.fn() } }))

const get = adminAxios.get as jest.Mock
const post = adminAxios.post as jest.Mock
const put = adminAxios.put as jest.Mock

// The vote as the API documents it.
const VOTE = {
  id: "b3c4d5e6-f708-4192-a3b4-c5d6e7f8a9b0",
  voter: {
    id: "a2b3c4d5-e6f7-4081-92a3-b4c5d6e7f8a9",
    email: "final_approval@example.com",
    first_name: "Final_Approval",
    last_name: "Tester",
  },
  decision: "APPROVE",
  comment: "Affordable, and the guarantors are strong.",
  decision_label: "Approve",
  created_at: "2026-11-28T10:00:00+01:00",
  updated_at: "2026-11-28T10:00:00+01:00",
}
const LOAN_ID = "b45363ca-4532-4b00-bdac-39acc6488184"

beforeEach(() => jest.clearAllMocks())

describe("loan votes API", () => {
  it("reads the votes and the tally", async () => {
    get.mockResolvedValue({
      data: {
        status: "success",
        response_code: 200,
        message: "Votes retrieved successfully.",
        data: { tally: { approve: 1, decline: 0, total: 1, voters: 3 }, votes: [VOTE] },
      },
    })
    const votes = await fetchLoanVotesRequest(LOAN_ID)
    expect(get).toHaveBeenCalledWith(`/api/v1/loans/${LOAN_ID}/votes/`)
    expect(votes.tally).toEqual({ approve: 1, decline: 0, total: 1, voters: 3 })
    expect(votes.votes[0].decision).toBe("APPROVE")
  })

  it("casts a vote with a trimmed comment", async () => {
    post.mockResolvedValue({ data: { status: "success", response_code: 201, message: "Vote cast.", data: VOTE } })
    await castLoanVoteRequest({ id: LOAN_ID, input: { decision: "APPROVE", comment: "  Strong guarantors " } })
    expect(post).toHaveBeenCalledWith(`/api/v1/loans/${LOAN_ID}/votes/`, {
      decision: "APPROVE",
      comment: "Strong guarantors",
    })
  })

  it("changes a vote by its id", async () => {
    const changed = { ...VOTE, decision: "DECLINE", decision_label: "Decline", updated_at: "2026-11-28T11:00:00+01:00" }
    put.mockResolvedValue({ data: { status: "success", response_code: 200, message: "Vote updated.", data: changed } })
    const vote = await changeLoanVoteRequest({
      id: LOAN_ID,
      voteId: VOTE.id,
      input: { decision: "DECLINE", comment: "The collateral is too thin." },
    })
    expect(put).toHaveBeenCalledWith(`/api/v1/loans/${LOAN_ID}/votes/${VOTE.id}/`, {
      decision: "DECLINE",
      comment: "The collateral is too thin.",
    })
    expect(vote.decision_label).toBe("Decline")
  })
})
