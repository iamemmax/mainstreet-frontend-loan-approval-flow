import { addLoanComment, getLoanCreditReport, listLoanComments } from "../handlers/loan-review"
import { getStore, type MockStore } from "../store"

let store: MockStore
beforeAll(async () => {
  store = await getStore()
})

describe("loan comments", () => {
  it("keeps comments per application, oldest first, with their author", () => {
    const author = { id: "cm1", name: "Bisola Adeyemi", role: "TEAM_LEAD" as const }
    addLoanComment(store, "L-c", author, "Please attach the signed guarantor form.")
    addLoanComment(
      store,
      "L-c",
      { ...author, id: "ro1", name: "Emmanuel Ayodeji", role: "RELATIONSHIP_OFFICER" },
      "Done.",
    )
    const comments = listLoanComments(store, "L-c")
    expect(comments.map((comment) => comment.body)).toEqual(["Please attach the signed guarantor form.", "Done."])
    expect(comments[0]).toMatchObject({ author_name: "Bisola Adeyemi", author_role: "TEAM_LEAD" })
    expect(listLoanComments(store, "L-other")).toEqual([])
  })
})

describe("loan credit report", () => {
  it("has a credit report once the application reaches verification, the same for everyone", () => {
    const pulledAt = "2026-11-19T10:00:00Z"
    expect(getLoanCreditReport(store, { loanId: "L-early", hasReachedVerification: false, pulledAt })).toBeNull()
    const first = getLoanCreditReport(store, { loanId: "L-same", hasReachedVerification: true, pulledAt })
    store.loanCreditReports.delete("L-same")
    const again = getLoanCreditReport(store, { loanId: "L-same", hasReachedVerification: true, pulledAt })
    expect(again?.facilities.map((facility) => facility.lender)).toEqual(
      first?.facilities.map((facility) => facility.lender),
    )
  })
})
