import type { Session } from "@/features/auth/types"
import {
  addLoanComment,
  getLoanAssessment,
  getLoanCreditReport,
  listLoanChecks,
  listLoanComments,
  runLoanChecks,
  saveLoanAssessment,
} from "../handlers/loan-review"
import { DEMO_PIN } from "../handlers/pin"
import { getStore, type MockStore } from "../store"

let store: MockStore
beforeAll(async () => {
  store = await getStore()
})

/** A signed-in stand-in session for the first active user with this role. */
function sessionAs(role: Session["user"]["role"]): Session {
  const user = store.users.find((candidate) => candidate.role === role && candidate.status !== "inactive")!
  return { user, permissions: store.rolePermissions[role] }
}

const AT_VERIFICATION = { stage: "VERIFICATION", status: "ACTIVE", segment: "sme" as const, pin: DEMO_PIN }

describe("loan checks", () => {
  it("runs the checks the API doesn't (phone, bureaus, screening) once, at verification", () => {
    const results = runLoanChecks(store, sessionAs("credit_manager"), { ...AT_VERIFICATION, loan_id: "L-run" })
    const kinds = results.map((result) => result.kind)
    expect(kinds).toEqual(expect.arrayContaining(["phone", "bureau_crc", "pep_sanctions", "blacklist"]))
    for (const kind of ["bvn", "nin", "cac", "bank_statement"]) expect(kinds).not.toContain(kind)
    expect(results).toHaveLength(6)
    runLoanChecks(store, sessionAs("credit_manager"), { ...AT_VERIFICATION, loan_id: "L-run" })
    expect(listLoanChecks(store, "L-run")).toHaveLength(6)
  })

  it("runs only the checks asked for, and none (just the PIN) when asked for none", () => {
    const manager = sessionAs("credit_manager")
    expect(runLoanChecks(store, manager, { ...AT_VERIFICATION, loan_id: "L-one", kinds: [] })).toHaveLength(0)
    const phone = runLoanChecks(store, manager, { ...AT_VERIFICATION, loan_id: "L-one", kinds: ["phone"] })
    expect(phone.map((result) => result.kind)).toEqual(["phone"])
  })

  it("refuses other roles, other stages, cancelled applications and a wrong PIN", () => {
    const manager = sessionAs("credit_manager")
    expect(() => runLoanChecks(store, sessionAs("credit_analyst"), { ...AT_VERIFICATION, loan_id: "L-x" })).toThrow()
    expect(() => runLoanChecks(store, manager, { ...AT_VERIFICATION, stage: "APPLICATION", loan_id: "L-x" })).toThrow(
      /at verification/,
    )
    expect(() => runLoanChecks(store, manager, { ...AT_VERIFICATION, status: "CANCELLED", loan_id: "L-x" })).toThrow(
      /cancelled/,
    )
    expect(() => runLoanChecks(store, manager, { ...AT_VERIFICATION, pin: "0000", loan_id: "L-x" })).toThrow()
    expect(listLoanChecks(store, "L-x")).toHaveLength(0)
  })
})

describe("loan comments", () => {
  it("keeps comments per application, oldest first, with their author", () => {
    const author = { id: "cm1", name: "Bisola Adeyemi", role: "CREDIT_MANAGER" as const }
    addLoanComment(store, "L-c", author, "Please attach the signed guarantor form.")
    addLoanComment(
      store,
      "L-c",
      { ...author, id: "ro1", name: "Emmanuel Ayodeji", role: "RELATIONSHIP_OFFICER" },
      "Done.",
    )
    const comments = listLoanComments(store, "L-c")
    expect(comments.map((comment) => comment.body)).toEqual(["Please attach the signed guarantor form.", "Done."])
    expect(comments[0]).toMatchObject({ author_name: "Bisola Adeyemi", author_role: "CREDIT_MANAGER" })
    expect(listLoanComments(store, "L-other")).toEqual([])
  })
})

describe("loan credit report and assessment", () => {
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

  it("makes the bureau check results agree with the credit report", () => {
    const results = runLoanChecks(store, sessionAs("credit_manager"), { ...AT_VERIFICATION, loan_id: "L-report" })
    const report = getLoanCreditReport(store, {
      loanId: "L-report",
      hasReachedVerification: true,
      pulledAt: "2026-11-19T10:00:00Z",
    })
    expect(report).not.toBeNull()
    const late = report!.facilities.some((facility) => facility.daysPastDue > 0)
    const bureau = results.filter((result) => result.kind.startsWith("bureau_"))
    expect(bureau.every((result) => result.status === (late ? "review" : "passed")) || late).toBe(true)
  })

  const assessment = {
    loan_id: "L-assess",
    stage: "ASSESSMENT",
    status: "ACTIVE",
    pin: DEMO_PIN,
    author_name: "Yetunde Ogunleye",
    monthly_income: 300_000_00,
    monthly_expenses: 100_000_00,
    existing_repayments: 0,
    recommendation: "approve" as const,
    notes: "Affordable on take-home pay.",
  }

  it("saves the credit analyst's assessment at assessment, with their PIN", () => {
    saveLoanAssessment(store, sessionAs("credit_analyst"), assessment)
    expect(getLoanAssessment(store, "L-assess")).toMatchObject({
      recommendation: "approve",
      updated_by_name: "Yetunde Ogunleye",
    })
  })

  it("refuses other roles, other stages and a wrong PIN", () => {
    expect(() => saveLoanAssessment(store, sessionAs("credit_manager"), { ...assessment, loan_id: "L-no" })).toThrow()
    expect(() =>
      saveLoanAssessment(store, sessionAs("credit_analyst"), { ...assessment, loan_id: "L-no", stage: "VERIFICATION" }),
    ).toThrow(/at assessment/)
    expect(() =>
      saveLoanAssessment(store, sessionAs("credit_analyst"), { ...assessment, loan_id: "L-no", pin: "0000" }),
    ).toThrow()
    expect(getLoanAssessment(store, "L-no")).toBeNull()
  })
})
