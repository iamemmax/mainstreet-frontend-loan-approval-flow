import { loanAccess, stageOfRole } from "../loan-access"

const officer = { id: "ro-1", role: "RELATIONSHIP_OFFICER" as const }
const otherOfficer = { id: "ro-2", role: "RELATIONSHIP_OFFICER" as const }
const creditManager = { id: "cm-1", role: "CREDIT_MANAGER" as const }
const analyst = { id: "ca-1", role: "CREDIT_ANALYST" as const }
const headOfCredit = { id: "hc-1", role: "HEAD_OF_CREDIT" as const }
const finalApproval = { id: "fa-1", role: "FINAL_APPROVAL" as const }
const finance = { id: "fm-1", role: "FINANCE_MANAGER" as const }

function loanAt(
  stage: "APPLICATION" | "VERIFICATION" | "ASSESSMENT" | "OFFER" | "APPROVAL" | "DISBURSEMENT",
  status: "ACTIVE" | "CANCELLED" = "ACTIVE",
) {
  return { stage, status, relationship_officer: { id: officer.id, email: "", first_name: "", last_name: "" } }
}

describe("loanAccess", () => {
  it("lets the booking officer edit, send on and cancel at APPLICATION, but not return", () => {
    expect(loanAccess(loanAt("APPLICATION"), officer)).toEqual({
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

  it("keeps other officers and other roles out at APPLICATION", () => {
    expect(loanAccess(loanAt("APPLICATION"), otherOfficer).isMine).toBe(false)
    expect(loanAccess(loanAt("APPLICATION"), creditManager).isMine).toBe(false)
  })

  it("lets a credit manager send on, return and cancel at VERIFICATION, but not edit; the officer only views", () => {
    expect(loanAccess(loanAt("VERIFICATION"), creditManager)).toEqual({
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
    expect(loanAccess(loanAt("VERIFICATION"), officer).isMine).toBe(false)
  })

  it("lets the credit analyst record the assessment at ASSESSMENT, and nobody else", () => {
    expect(loanAccess(loanAt("ASSESSMENT"), analyst)).toMatchObject({ isMine: true, canAssess: true, canEdit: false })
    expect(loanAccess(loanAt("VERIFICATION"), analyst).canAssess).toBe(false)
    expect(loanAccess(loanAt("ASSESSMENT"), creditManager).canAssess).toBe(false)
  })

  it("lets the analyst send on, return and make (not send) counter offers at ASSESSMENT", () => {
    expect(loanAccess(loanAt("ASSESSMENT"), analyst)).toMatchObject({
      canAdvance: true,
      canReturn: true,
      canCounterOffer: true,
      canSendCounterOffer: false,
      canVote: false,
    })
  })

  it("lets the head of credit send on, return, make and send counter offers at OFFER", () => {
    expect(loanAccess(loanAt("OFFER"), headOfCredit)).toMatchObject({
      isMine: true,
      canAdvance: true,
      canReturn: true,
      canCancel: true,
      canCounterOffer: true,
      canSendCounterOffer: true,
      canVote: false,
    })
    expect(loanAccess(loanAt("OFFER"), analyst).isMine).toBe(false)
    expect(loanAccess(loanAt("OFFER"), finalApproval).isMine).toBe(false)
  })

  it("lets final approval vote, return and cancel at APPROVAL, without sending on or counter offers", () => {
    expect(loanAccess(loanAt("APPROVAL"), finalApproval)).toMatchObject({
      isMine: true,
      canVote: true,
      canAdvance: false,
      canReturn: true,
      canCancel: true,
      canCounterOffer: false,
      canSendCounterOffer: false,
    })
    expect(loanAccess(loanAt("APPROVAL"), headOfCredit).isMine).toBe(false)
    expect(loanAccess(loanAt("OFFER"), finalApproval).canVote).toBe(false)
    expect(loanAccess({ ...loanAt("APPROVAL"), status: "CANCELLED" }, finalApproval).canVote).toBe(false)
  })

  it("gives finance disbursement, with no actions there yet", () => {
    expect(loanAccess(loanAt("DISBURSEMENT"), finance)).toMatchObject({
      isMine: true,
      canEdit: false,
      canAdvance: false,
      canReturn: false,
      canCancel: false,
    })
    expect(loanAccess(loanAt("DISBURSEMENT"), finalApproval).isMine).toBe(false)
  })

  it("allows nothing on a cancelled application, at a stage without actions, or when signed out", () => {
    expect(loanAccess(loanAt("APPLICATION", "CANCELLED"), officer).isMine).toBe(false)
    expect(loanAccess(loanAt("APPLICATION"), null).isMine).toBe(false)
  })
})

describe("stageOfRole", () => {
  it("names the stage each acting role works on", () => {
    expect(stageOfRole("RELATIONSHIP_OFFICER")).toBe("APPLICATION")
    expect(stageOfRole("CREDIT_MANAGER")).toBe("VERIFICATION")
    expect(stageOfRole("CREDIT_ANALYST")).toBe("ASSESSMENT")
    expect(stageOfRole("HEAD_OF_CREDIT")).toBe("OFFER")
    expect(stageOfRole("FINAL_APPROVAL")).toBe("APPROVAL")
    expect(stageOfRole("FINANCE_MANAGER")).toBe("DISBURSEMENT")
  })
})
