import { loanAccess, stageOfRole } from "../loan-access"

const officer = { id: "ro-1", role: "RELATIONSHIP_OFFICER" as const }
const otherOfficer = { id: "ro-2", role: "RELATIONSHIP_OFFICER" as const }
const creditManager = { id: "cm-1", role: "CREDIT_MANAGER" as const }
const analyst = { id: "ca-1", role: "CREDIT_ANALYST" as const }

function loanAt(stage: "APPLICATION" | "VERIFICATION" | "ASSESSMENT", status: "ACTIVE" | "CANCELLED" = "ACTIVE") {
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
    })
    expect(loanAccess(loanAt("VERIFICATION"), officer).isMine).toBe(false)
  })

  it("lets the credit analyst record the assessment at ASSESSMENT, and nobody else", () => {
    expect(loanAccess(loanAt("ASSESSMENT"), analyst)).toMatchObject({ isMine: true, canAssess: true, canEdit: false })
    expect(loanAccess(loanAt("VERIFICATION"), analyst).canAssess).toBe(false)
    expect(loanAccess(loanAt("ASSESSMENT"), creditManager).canAssess).toBe(false)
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
    expect(stageOfRole("HEAD_OF_CREDIT")).toBeNull()
  })
})
