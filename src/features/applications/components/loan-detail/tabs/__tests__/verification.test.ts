import { activityLogSchema } from "@/features/api/schemas/activity-logs/activity-logs.schema"
import type { LoanDetail, Statement } from "@/features/api/types/loans/loans.types"
import { activityTone } from "@/features/admin/components/activity/activity-tone"
import { visibleLoanTabs } from "../tabs"
import { tallyChecks } from "../verification/check-summary"
import { failedOtherPeople, pendingIdentityChecks, personCheck } from "../verification/identity-checks"
import { loanCheckResults, pendingNote, requiredLoanChecks } from "../verification/loan-checks"
import { singleCheckFor } from "../verification/single-check"

function statement(status: Statement["status"], extra: Partial<Statement> = {}) {
  return {
    status,
    file: { key: "k", file_name: "statement.pdf", content_type: "application/pdf", size: 1 },
    processed_at: "2026-11-10T09:00:00Z",
    failure_reason: "",
    average_monthly_credits: "500000.00",
    ...extra,
  } as Statement
}

const NO_CHECKS = { bvn_verified: false, nin_verified: false, cac_verified: false, drivers_license_verified: false }

/** Someone on the application, with numbers for every check and none passed yet. */
function person(id: string, extra: Record<string, unknown> = {}) {
  return {
    id,
    first_name: "Ada",
    middle_name: "",
    last_name: id,
    bvn: "22212344648",
    nin: "12345678901",
    rc_number: "",
    drivers_license_number: "",
    ...NO_CHECKS,
    ...extra,
  }
}

/** A ₦1.5m, 6-month Retail loan at 3.5% with these statements, an applicant and two guarantors. */
function loanWith(statements: Statement[], code = "RTL-SAL") {
  return {
    loan_applicant: person("applicant"),
    guarantors: [
      { ...person("g1"), position: 0 },
      { ...person("g2"), position: 1 },
    ],
    stage: "BRANCH_MANAGER",
    amount: "1500000.00",
    tenor_months: 6,
    interest_rate: "3.50",
    updated_at: "2026-11-10T09:00:00Z",
    loan_product: { id: "p1", code, name: "Salary Advance" },
    statements,
  } as unknown as LoanDetail
}

function loanAt(stage: LoanDetail["stage"]) {
  return { stage } as LoanDetail
}

describe("verification checks", () => {
  it("asks only for the checks the API runs: CAC for SME; the licence check is optional", () => {
    expect(requiredLoanChecks(loanWith([]))).toEqual(["bvn", "nin", "bank_statement"])
    expect(requiredLoanChecks(loanWith([], "SME-WCL"))).toEqual(["bvn", "nin", "cac", "bank_statement"])
    for (const kind of ["employer", "bureau_crc", "pep_sanctions", "blacklist", "drivers_license"]) {
      expect(requiredLoanChecks(loanWith([]))).not.toContain(kind)
    }
  })

  it("passes the statement check once a statement is read, even if another failed, and fails it when none is", () => {
    const read = loanCheckResults(loanWith([statement("COMPLETED")])).get("bank_statement")
    expect(read?.status).toBe("passed")
    expect(read?.detail).toContain("60.5%")
    const oneFailed = loanWith([statement("COMPLETED"), statement("FAILED", { failure_reason: "Password protected" })])
    expect(loanCheckResults(oneFailed).get("bank_statement")?.status).toBe("passed")
    const noneRead = loanWith([statement("FAILED", { failure_reason: "Password protected" })])
    expect(loanCheckResults(noneRead).get("bank_statement")).toMatchObject({
      status: "failed",
      detail: "Password protected",
    })
  })

  it("leaves checks the API hasn't run as not run, with a reason for the statement", () => {
    const reading = loanWith([statement("PROCESSING")])
    expect(loanCheckResults(reading).size).toBe(0)
    expect(pendingNote("bank_statement", reading)).toBe("The statement is still being read.")
    expect(pendingNote("bank_statement", loanWith([]))).toBe("No statement of account is attached.")
    const tally = tallyChecks(requiredLoanChecks(reading), loanCheckResults(reading))
    expect(tally).toMatchObject({ notRun: 3, total: 3 })
  })
})

describe("visibleLoanTabs", () => {
  it("gives the assessment tab to the credit analyst and MCC, and no credit history tab", () => {
    expect(visibleLoanTabs(loanAt("BRANCH_MANAGER"), "CREDIT_ANALYST", false)).toContain("assessment")
    expect(visibleLoanTabs(loanAt("BRANCH_MANAGER"), "CREDIT_ANALYST", false)).not.toContain("credit")
    expect(visibleLoanTabs(loanAt("MCC"), "MCC", false)).toContain("assessment")
    expect(visibleLoanTabs(loanAt("BRANCH_MANAGER"), "BRANCH_MANAGER", false)).not.toContain("assessment")
    expect(visibleLoanTabs(loanAt("RELATIONSHIP_OFFICER"), "RELATIONSHIP_OFFICER", false)).not.toContain("assessment")
  })

  it("gives the offer letter to the credit admin only, once the application is with them", () => {
    expect(visibleLoanTabs(loanAt("CREDIT_ADMIN"), "CREDIT_ADMIN", false)).toContain("letter")
    expect(visibleLoanTabs(loanAt("BCC"), "CREDIT_ADMIN", false)).not.toContain("letter")
    expect(visibleLoanTabs(loanAt("CREDIT_ADMIN"), "MCC", false)).not.toContain("letter")
  })

  it("always shows verification to the identity checkers: the branch manager and the team lead", () => {
    expect(visibleLoanTabs(loanAt("RELATIONSHIP_OFFICER"), "BRANCH_MANAGER", false)).toContain("verification")
    expect(visibleLoanTabs(loanAt("RELATIONSHIP_OFFICER"), "TEAM_LEAD", false)).toContain("verification")
  })

  it("shows it to later roles once the application reaches the identity check, never to the officer", () => {
    expect(visibleLoanTabs(loanAt("RELATIONSHIP_OFFICER"), "CREDIT_ANALYST", false)).not.toContain("verification")
    expect(visibleLoanTabs(loanAt("TEAM_LEAD"), "CREDIT_ANALYST", false)).toContain("verification")
    expect(visibleLoanTabs(loanAt("BRANCH_MANAGER"), "RELATIONSHIP_OFFICER", false)).not.toContain("verification")
  })

  it("shows counter offers from the credit analyst on, and never a votes tab", () => {
    expect(visibleLoanTabs(loanAt("HEAD_SME"), "MCC", false)).not.toContain("offers")
    expect(visibleLoanTabs(loanAt("CREDIT_ANALYST"), "MCC", false)).toContain("offers")
    expect(visibleLoanTabs(loanAt("MCC"), "MCC", false)).not.toContain("votes")
  })
})

describe("activity entries", () => {
  const entry = {
    id: "1",
    created_at: "2026-11-16T10:00:00Z",
    category: "LOAN_APPLICATIONS",
    category_label: "Loan applications",
    sub_category: "ADVANCE_LOAN_APPLICATION",
    sub_category_label: "Advance loan application",
    action: "ADVANCE",
    action_label: "Advance",
    source: "API",
    description: "Moved to verification.",
    actor_id: "u1",
    actor_email: "ro@example.com",
    actor_name: "Emmanuel Ayodeji",
    actor_role: "RELATIONSHIP_OFFICER",
    target_model: "workflow.LoanApplication",
    target_table: "workflow_loanapplication",
    target_id: "L1",
    target_label: "LA-20261113-0002",
    context_model: "",
    context_id: "",
    changes: { stage: { from: "RELATIONSHIP_OFFICER", to: "BRANCH_MANAGER" } },
    request_id: "r1",
    ip_address: null,
    user_agent: "",
    method: "POST",
    path: "/api/v1/loans/L1/advance/",
  }

  it("reads stage moves, and actions the app doesn't know yet, without failing", () => {
    expect(activityLogSchema.safeParse(entry).success).toBe(true)
    expect(activityLogSchema.safeParse({ ...entry, action: "APPROVE" }).success).toBe(true)
    expect(activityTone("RETURN")).toBe("warning")
    expect(activityTone("APPROVE")).toBe("neutral")
  })
})

describe("identity checks", () => {
  const at = "2026-11-17T10:00:00Z"
  const applicant = (extra: Record<string, unknown>) => person("applicant", extra) as LoanDetail["loan_applicant"]

  it("passes a check the API saved as passed on the person, and leaves an unchecked one as not run", () => {
    expect(personCheck("BVN", applicant({ bvn_verified: true }), [], at)?.status).toBe("passed")
    expect(personCheck("NIN", applicant({}), [], at)).toBeNull()
  })

  it("shows this session's failure for that person with the API's message", () => {
    const failed = { personId: "applicant", type: "NIN" as const, passed: false, message: "Names don't match.", at }
    expect(personCheck("NIN", applicant({}), [failed], at)).toMatchObject({ status: "failed", detail: failed.message })
    expect(
      personCheck("NIN", { ...person("g1"), position: 0 } as LoanDetail["guarantors"][number], [failed], at),
    ).toBeNull()
  })

  it("drops a pass from this session once the API clears the flag, e.g. after the name changed", () => {
    const passed = { personId: "applicant", type: "BVN" as const, passed: true, message: "Passed.", at }
    expect(personCheck("BVN", applicant({}), [passed], at)).toBeNull()
  })

  it("runs BVN and NIN for everyone, and the licence only when there's a licence number", () => {
    const pending = pendingIdentityChecks(loanWith([]), [], false)
    const names = pending.map((check) => `${check.person.role} ${check.type}`)
    expect(names).toEqual([
      "Applicant BVN",
      "Applicant NIN",
      "Guarantor 1 BVN",
      "Guarantor 1 NIN",
      "Guarantor 2 BVN",
      "Guarantor 2 NIN",
    ])
  })

  it("skips a guarantor's check when that number was left blank", () => {
    const loan = loanWith([])
    loan.guarantors[1] = { ...loan.guarantors[1], bvn: "", nin: "" }
    const names = pendingIdentityChecks(loan, [], false).map((check) => `${check.person.role} ${check.type}`)
    expect(names).not.toContain("Guarantor 2 BVN")
    expect(names).not.toContain("Guarantor 2 NIN")
  })

  it("counts the guarantors' failed checks", () => {
    const failed = { personId: "g2", type: "BVN" as const, passed: false, message: "No match.", at }
    expect(failedOtherPeople(loanWith([]), [failed])).toBe(1)
  })
})

describe("running one check", () => {
  const at = "2026-11-19T10:00:00Z"
  const result = (kind: "bvn", status: "passed" | "failed") =>
    new Map([[kind, { kind, status, detail: "", provider: "", at }]])

  it("offers the applicant's identity checks, again after a failure, but not once passed", () => {
    expect(singleCheckFor("bvn", loanWith([]), new Map())).toMatchObject({ identity: { type: "BVN" } })
    expect(singleCheckFor("bvn", loanWith([]), result("bvn", "failed"))).not.toBeNull()
    expect(singleCheckFor("bvn", loanWith([]), result("bvn", "passed"))).toBeNull()
  })

  it("never offers the statement or a licence check without a number", () => {
    expect(singleCheckFor("bank_statement", loanWith([]), new Map())).toBeNull()
    expect(singleCheckFor("drivers_license", loanWith([]), new Map())).toBeNull()
  })
})
