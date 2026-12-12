import type { LoanStage } from "@/features/api/types/loans/loans.types"
import { loanAccess, stageOfRole } from "../loan-access"

const officer = { id: "ro-1", role: "RELATIONSHIP_OFFICER" as const }
const otherOfficer = { id: "ro-2", role: "RELATIONSHIP_OFFICER" as const }
const branchManager = { id: "bm-1", role: "BRANCH_MANAGER" as const }
const teamLead = { id: "tl-1", role: "TEAM_LEAD" as const }
const supervisor = { id: "bs-1", role: "BRANCH_SUPERVISOR" as const }
const headSme = { id: "hs-1", role: "HEAD_SME" as const }
const headRetail = { id: "hr-1", role: "HEAD_RETAIL" as const }
const analyst = { id: "ca-1", role: "CREDIT_ANALYST" as const }
const mcc = { id: "mcc-1", role: "MCC" as const }
const admin = { id: "sa-1", role: "SYSTEM_ADMINISTRATOR" as const }

/** Someone holding an application, as the API names them. */
function holder(id: string) {
  return { id, email: "", first_name: "", last_name: "" }
}

function loanAt(stage: LoanStage, status: "ACTIVE" | "CANCELLED" = "ACTIVE", creditAnalyst: string | null = null) {
  return {
    stage,
    status,
    relationship_officer: holder(officer.id),
    credit_analyst: creditAnalyst === null ? null : holder(creditAnalyst),
  }
}

describe("loanAccess", () => {
  it("lets the booking officer edit, send on and cancel at their stage, but not return", () => {
    expect(loanAccess(loanAt("RELATIONSHIP_OFFICER"), officer)).toEqual({
      isMine: true,
      canEdit: true,
      canAdvance: true,
      canReturn: false,
      canCancel: true,
      canRunChecks: false,
      canAssess: false,
      canCounterOffer: false,
      canSendCounterOffer: false,
      canVote: false,
    })
  })

  it("keeps other officers and other roles out at the relationship officer", () => {
    expect(loanAccess(loanAt("RELATIONSHIP_OFFICER"), otherOfficer).isMine).toBe(false)
    expect(loanAccess(loanAt("RELATIONSHIP_OFFICER"), branchManager).isMine).toBe(false)
  })

  it.each([
    ["BRANCH_MANAGER", branchManager],
    ["TEAM_LEAD", teamLead],
  ] as const)("lets the %s run the identity checks, send on, return and cancel, but not edit", (stage, user) => {
    expect(loanAccess(loanAt(stage), user)).toEqual({
      isMine: true,
      canEdit: false,
      canAdvance: true,
      canReturn: true,
      canCancel: true,
      canRunChecks: true,
      canAssess: false,
      canCounterOffer: false,
      canSendCounterOffer: false,
      canVote: false,
    })
    expect(loanAccess(loanAt(stage), officer).isMine).toBe(false)
  })

  it("keeps each route's desks to their own stage", () => {
    expect(loanAccess(loanAt("BRANCH_MANAGER"), teamLead).isMine).toBe(false)
    expect(loanAccess(loanAt("TEAM_LEAD"), branchManager).isMine).toBe(false)
    expect(loanAccess(loanAt("HEAD_SME"), supervisor).isMine).toBe(false)
  })

  it.each([
    ["BRANCH_SUPERVISOR", supervisor],
    ["HEAD_RETAIL", headRetail],
    ["HEAD_SME", headSme],
  ] as const)("lets the %s send on, return and cancel, without checks or counter offers", (stage, user) => {
    expect(loanAccess(loanAt(stage), user)).toMatchObject({
      isMine: true,
      canAdvance: true,
      canReturn: true,
      canCancel: true,
      canRunChecks: false,
      canCounterOffer: false,
    })
  })

  it("lets the credit analyst assess, send on, return, and make and send counter offers", () => {
    expect(loanAccess(loanAt("CREDIT_ANALYST"), analyst)).toMatchObject({
      isMine: true,
      canAssess: true,
      canAdvance: true,
      canReturn: true,
      canCounterOffer: true,
      canSendCounterOffer: true,
      canVote: false,
    })
    expect(loanAccess(loanAt("BRANCH_SUPERVISOR"), analyst).canAssess).toBe(false)
  })

  it("lets any credit analyst pick up an unheld application, then only the one holding it", () => {
    const otherAnalyst = { id: "ca-2", role: "CREDIT_ANALYST" as const }
    expect(loanAccess(loanAt("CREDIT_ANALYST"), otherAnalyst).isMine).toBe(true)
    expect(loanAccess(loanAt("CREDIT_ANALYST", "ACTIVE", analyst.id), analyst).isMine).toBe(true)
    expect(loanAccess(loanAt("CREDIT_ANALYST", "ACTIVE", analyst.id), otherAnalyst).isMine).toBe(false)
  })

  it("lets MCC vote, return and cancel, without sending on or counter offers", () => {
    expect(loanAccess(loanAt("MCC"), mcc)).toMatchObject({
      isMine: true,
      canVote: true,
      canAdvance: false,
      canReturn: true,
      canCancel: true,
      canCounterOffer: false,
    })
    expect(loanAccess(loanAt("MCC"), analyst).isMine).toBe(false)
    expect(loanAccess(loanAt("CREDIT_ANALYST"), mcc).canVote).toBe(false)
    expect(loanAccess(loanAt("MCC", "CANCELLED"), mcc).canVote).toBe(false)
  })

  it("allows nothing on a cancelled application, to the administrator, or when signed out", () => {
    expect(loanAccess(loanAt("RELATIONSHIP_OFFICER", "CANCELLED"), officer).isMine).toBe(false)
    expect(loanAccess(loanAt("MCC"), admin).isMine).toBe(false)
    expect(loanAccess(loanAt("RELATIONSHIP_OFFICER"), null).isMine).toBe(false)
  })
})

describe("stageOfRole", () => {
  it("is the stage named after the role, and none for the administrator", () => {
    expect(stageOfRole("RELATIONSHIP_OFFICER")).toBe("RELATIONSHIP_OFFICER")
    expect(stageOfRole("TEAM_LEAD")).toBe("TEAM_LEAD")
    expect(stageOfRole("MCC")).toBe("MCC")
    expect(stageOfRole("SYSTEM_ADMINISTRATOR")).toBeNull()
  })
})
