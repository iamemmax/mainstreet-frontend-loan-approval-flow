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

/** A ₦1.5m, 6-month Retail loan at 3.5% with these statements, an applicant, next of kin and two guarantors. */
function loanWith(statements: Statement[], code = "RTL-SAL") {
  return {
    loan_applicant: person("applicant"),
    next_of_kin: person("kin"),
    guarantors: [
      { ...person("g1"), position: 0 },
      { ...person("g2"), position: 1 },
    ],
    stage: "VERIFICATION",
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
  it("needs CAC for SME and employer for Retail, nine checks either way (no phone check); the licence check is optional", () => {
    expect(requiredLoanChecks(loanWith([]))).toContain("employer")
    expect(requiredLoanChecks(loanWith([], "SME-WCL"))).toContain("cac")
    expect(requiredLoanChecks(loanWith([]))).toHaveLength(9)
    expect(requiredLoanChecks(loanWith([]))).not.toContain("phone")
    expect(requiredLoanChecks(loanWith([]))).not.toContain("drivers_license")
  })

  it("passes the statement check once every statement is read, and fails it when one can't be", () => {
    const read = loanCheckResults(loanWith([statement("COMPLETED")])).get("bank_statement")
    expect(read?.status).toBe("passed")
    expect(read?.detail).toContain("60.5%")
    const failed = loanWith([statement("COMPLETED"), statement("FAILED", { failure_reason: "Password protected" })])
    expect(loanCheckResults(failed).get("bank_statement")).toMatchObject({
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
    expect(tally).toMatchObject({ notRun: 9, total: 9 })
  })
})

describe("visibleLoanTabs", () => {
  it("gives the credit history and assessment tabs to the credit analyst and the approvers", () => {
    expect(visibleLoanTabs(loanAt("VERIFICATION"), "CREDIT_ANALYST")).toEqual(
      expect.arrayContaining(["credit", "assessment"]),
    )
    expect(visibleLoanTabs(loanAt("VERIFICATION"), "HEAD_OF_CREDIT")).toContain("assessment")
    expect(visibleLoanTabs(loanAt("VERIFICATION"), "CREDIT_MANAGER")).not.toContain("credit")
    expect(visibleLoanTabs(loanAt("APPLICATION"), "RELATIONSHIP_OFFICER")).not.toContain("assessment")
  })

  it("always shows verification to the credit manager", () => {
    expect(visibleLoanTabs(loanAt("APPLICATION"), "CREDIT_MANAGER")).toContain("verification")
  })

  it("shows it to later roles once the application reaches verification, never to the officer", () => {
    expect(visibleLoanTabs(loanAt("APPLICATION"), "CREDIT_ANALYST")).not.toContain("verification")
    expect(visibleLoanTabs(loanAt("VERIFICATION"), "CREDIT_ANALYST")).toContain("verification")
    expect(visibleLoanTabs(loanAt("VERIFICATION"), "RELATIONSHIP_OFFICER")).not.toContain("verification")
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
    changes: { stage: { from: "APPLICATION", to: "VERIFICATION" } },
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
    expect(personCheck("NIN", person("kin") as LoanDetail["next_of_kin"], [failed], at)).toBeNull()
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
      "Next of kin BVN",
      "Next of kin NIN",
      "Guarantor 1 BVN",
      "Guarantor 1 NIN",
      "Guarantor 2 BVN",
      "Guarantor 2 NIN",
    ])
  })

  it("counts the next of kin's and guarantors' failed checks", () => {
    const failed = { personId: "g2", type: "BVN" as const, passed: false, message: "No match.", at }
    expect(failedOtherPeople(loanWith([]), [failed])).toBe(1)
  })
})

describe("running one check", () => {
  const at = "2026-11-19T10:00:00Z"
  const result = (kind: "bvn" | "blacklist", status: "passed" | "failed") =>
    new Map([[kind, { kind, status, detail: "", provider: "", at }]])

  it("offers the applicant's identity checks, again after a failure, but not once passed", () => {
    expect(singleCheckFor("bvn", loanWith([]), new Map())).toMatchObject({ identity: { type: "BVN" } })
    expect(singleCheckFor("bvn", loanWith([]), result("bvn", "failed"))).not.toBeNull()
    expect(singleCheckFor("bvn", loanWith([]), result("bvn", "passed"))).toBeNull()
  })

  it("offers the other checks once, never the statement or a licence check without a number", () => {
    expect(singleCheckFor("blacklist", loanWith([]), new Map())).toMatchObject({ standInKind: "blacklist" })
    expect(singleCheckFor("blacklist", loanWith([]), result("blacklist", "failed"))).toBeNull()
    expect(singleCheckFor("bank_statement", loanWith([]), new Map())).toBeNull()
    expect(singleCheckFor("drivers_license", loanWith([]), new Map())).toBeNull()
  })
})
