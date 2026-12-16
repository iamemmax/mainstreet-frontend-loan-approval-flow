import type { LoanStage, LoanStatus } from "@/features/api/types/loans/loans.types"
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

function loanAt(stage: LoanStage, status: LoanStatus = "ACTIVE", creditAnalyst: string | null = null) {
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
      canRecommend: false,
      canFinalApprove: false,
      canDisburse: false,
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
      canRecommend: false,
      canFinalApprove: false,
      canDisburse: false,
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

  it("lets the credit analyst assess, send on, return, and make counter offers", () => {
    expect(loanAccess(loanAt("CREDIT_ANALYST"), analyst)).toMatchObject({
      isMine: true,
      canAssess: true,
      canAdvance: true,
      canReturn: true,
      canCounterOffer: true,
    })
    expect(loanAccess(loanAt("BRANCH_SUPERVISOR"), analyst).canAssess).toBe(false)
  })

  it("lets any credit analyst pick up an unheld application, then only the one holding it", () => {
    const otherAnalyst = { id: "ca-2", role: "CREDIT_ANALYST" as const }
    expect(loanAccess(loanAt("CREDIT_ANALYST"), otherAnalyst).isMine).toBe(true)
    expect(loanAccess(loanAt("CREDIT_ANALYST", "ACTIVE", analyst.id), analyst).isMine).toBe(true)
    expect(loanAccess(loanAt("CREDIT_ANALYST", "ACTIVE", analyst.id), otherAnalyst).isMine).toBe(false)
  })

  it("lets MCC return, cancel and make counter offers, without sending on below level 3", () => {
    expect(loanAccess(loanAt("MCC"), mcc)).toMatchObject({
      isMine: true,
      canAdvance: false,
      canReturn: true,
      canCancel: true,
      canCounterOffer: true,
    })
    expect(loanAccess(loanAt("MCC"), analyst).isMine).toBe(false)
    expect(loanAccess(loanAt("CREDIT_ANALYST"), mcc).isMine).toBe(false)
    expect(loanAccess(loanAt("MCC", "CANCELLED"), mcc).isMine).toBe(false)
  })

  it("gives each MCC level its own decisions, and keeps other levels out", () => {
    const atLevel = (level: 1 | 2 | 3) => ({ ...loanAt("MCC"), mcc_stage: level })
    const member = (level: number) => ({ ...mcc, mcc_level: level })
    expect(loanAccess(atLevel(1), member(1))).toMatchObject({
      canRecommend: true,
      canFinalApprove: false,
      canAdvance: false,
    })
    expect(loanAccess(atLevel(2), member(2))).toMatchObject({
      canRecommend: true,
      canFinalApprove: true,
      canAdvance: false,
    })
    expect(loanAccess(atLevel(3), member(3))).toMatchObject({
      canRecommend: false,
      canFinalApprove: true,
      canAdvance: true,
    })
    expect(loanAccess(atLevel(2), member(1)).isMine).toBe(false)
  })

  it("lets BCC give the final approval, and leaves it with the applicant until they answer", () => {
    const bcc = { id: "bcc-1", role: "BCC" as const }
    expect(loanAccess(loanAt("BCC"), bcc)).toMatchObject({ canFinalApprove: true, canReturn: true, canCancel: true })
    const offerSent = {
      ...loanAt("PENDING_APPROVAL", "PENDING_APPROVAL"),
      final_approval_stage: "BCC" as const,
      applicant_response: "SENT" as const,
    }
    expect(loanAccess(offerSent, bcc)).toMatchObject({ isMine: false, canReturn: false, canCancel: false })
    expect(loanAccess({ ...offerSent, applicant_response: "DECLINED" }, bcc)).toMatchObject({
      isMine: true,
      canReturn: true,
      canCancel: true,
      canFinalApprove: false,
    })
  })

  it("gives a declined offer back only to the MCC level that approved it", () => {
    const approval = {
      from_stage: "MCC" as const,
      to_stage: "PENDING_APPROVAL" as const,
      from_mcc_stage: 2 as const,
      performed_by: holder("mcc-2"),
    }
    const declined = {
      ...loanAt("PENDING_APPROVAL", "PENDING_APPROVAL"),
      final_approval_stage: "MCC" as const,
      applicant_response: "DECLINED" as const,
      stage_actions: [approval],
    }
    expect(loanAccess(declined, { ...mcc, mcc_level: 2 })).toMatchObject({ canReturn: true, canCancel: true })
    expect(loanAccess(declined, { ...mcc, mcc_level: 1 }).isMine).toBe(false)
    expect(loanAccess(declined, { ...mcc, mcc_level: 3 }).isMine).toBe(false)
    expect(loanAccess({ ...declined, applicant_response: "SENT" }, { ...mcc, mcc_level: 2 }).isMine).toBe(false)
  })

  it("lets the branch supervisor assess an application only when its amount is within their limit", () => {
    expect(loanAccess(loanAt("HEAD_RETAIL"), headRetail).canAssess).toBe(false)
    expect(loanAccess(loanAt("HEAD_RETAIL"), headRetail, { supervisorAssesses: true }).canAssess).toBe(true)
    expect(loanAccess(loanAt("CREDIT_ANALYST"), headRetail, { supervisorAssesses: true }).canAssess).toBe(false)
  })

  it("lets disbursement pay out once the applicant accepted, and nobody touch it after", () => {
    const disbursement = { id: "d-1", role: "DISBURSEMENT" as const }
    expect(loanAccess(loanAt("DISBURSEMENT"), disbursement)).toMatchObject({ canDisburse: true, canAdvance: false })
    expect(loanAccess(loanAt("DISBURSEMENT", "DISBURSED"), disbursement).isMine).toBe(false)
  })

  it("gives a returned application back only to whoever sent it on from that stage", () => {
    const otherManager = { id: "bm-2", role: "BRANCH_MANAGER" as const }
    const sentOn = {
      from_stage: "BRANCH_MANAGER" as const,
      to_stage: "HEAD_RETAIL" as const,
      from_mcc_stage: null,
      performed_by: holder(branchManager.id),
    }
    const returned = { ...loanAt("BRANCH_MANAGER"), stage_actions: [sentOn] }
    expect(loanAccess(returned, branchManager)).toMatchObject({ isMine: true, canReturn: true, canCancel: true })
    expect(loanAccess(returned, otherManager)).toMatchObject({ isMine: false, canReturn: false, canCancel: false })
    // On its first visit any branch manager may take it.
    expect(loanAccess(loanAt("BRANCH_MANAGER"), otherManager).isMine).toBe(true)
  })

  it("at MCC holds a returned application for whoever sent it on from that level only", () => {
    const otherMember = { id: "mcc-2", role: "MCC" as const, mcc_level: 2 }
    const member = { ...mcc, mcc_level: 2 }
    const fromLevelOne = {
      from_stage: "MCC" as const,
      to_stage: "MCC" as const,
      from_mcc_stage: 1 as const,
      performed_by: holder("mcc-9"),
    }
    const fromLevelTwo = {
      from_stage: "MCC" as const,
      to_stage: "MCC" as const,
      from_mcc_stage: 2 as const,
      performed_by: holder(member.id),
    }
    const atLevelTwo = { ...loanAt("MCC"), mcc_stage: 2 as const, stage_actions: [fromLevelOne] }
    expect(loanAccess(atLevelTwo, otherMember).isMine).toBe(true)
    const returnedToTwo = { ...atLevelTwo, stage_actions: [fromLevelOne, fromLevelTwo] }
    expect(loanAccess(returnedToTwo, member).isMine).toBe(true)
    expect(loanAccess(returnedToTwo, otherMember).isMine).toBe(false)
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
