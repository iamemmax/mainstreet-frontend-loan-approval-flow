import type { LoanDetail, LoanStage } from "@/features/api/types/loans/loans.types"
import {
  categoryFromStages,
  earlierStages,
  hasReachedStep,
  nextStage,
  previousStage,
  isSupervisorAssessed,
  skipsCreditAnalyst,
} from "../loan-route"

/** The fields the route helpers read, with any moves between stages. */
function loanWith(stage: LoanStage, moves: [LoanStage, LoanStage][] = []): Pick<LoanDetail, "stage" | "stage_actions"> {
  return {
    stage,
    stage_actions: moves.map(([from_stage, to_stage], index) => ({
      id: `move-${index}`,
      action: "ADVANCE" as const,
      from_stage,
      to_stage,
      reason: "",
      from_mcc_stage: null,
      to_mcc_stage: null,
      performed_by: null,
      created_at: "2026-12-01T09:00:00Z",
    })),
  }
}

describe("nextStage and previousStage", () => {
  it("follow the retail route", () => {
    expect(nextStage("RELATIONSHIP_OFFICER", "RETAIL")).toBe("BRANCH_MANAGER")
    // The old branch supervisor step is hidden: the branch supervisor (HEAD_RETAIL) comes after the branch manager.
    expect(nextStage("BRANCH_MANAGER", "RETAIL")).toBe("HEAD_RETAIL")
    expect(nextStage("HEAD_RETAIL", "RETAIL")).toBe("CREDIT_ANALYST")
    expect(previousStage("CREDIT_ANALYST", "RETAIL")).toBe("HEAD_RETAIL")
  })

  it("follow the SME route", () => {
    expect(nextStage("RELATIONSHIP_OFFICER", "SME")).toBe("TEAM_LEAD")
    expect(nextStage("TEAM_LEAD", "SME")).toBe("HEAD_SME")
    expect(nextStage("CREDIT_ANALYST", "SME")).toBe("MCC")
    expect(previousStage("CREDIT_ANALYST", "SME")).toBe("HEAD_SME")
  })

  it("stop at either end, and say nothing while the category isn't known", () => {
    expect(nextStage("MCC", "RETAIL")).toBe("BCC")
    expect(nextStage("DISBURSEMENT", "RETAIL")).toBeNull()
    expect(previousStage("RELATIONSHIP_OFFICER", "SME")).toBeNull()
    expect(nextStage("RELATIONSHIP_OFFICER", null)).toBeNull()
  })
})

describe("earlierStages", () => {
  it("lists every stage it can be returned to on its own route, nearest first", () => {
    expect(earlierStages("HEAD_SME", "SME")).toEqual(["TEAM_LEAD", "RELATIONSHIP_OFFICER"])
    expect(earlierStages("CREDIT_ANALYST", "RETAIL")).toEqual(["HEAD_RETAIL", "BRANCH_MANAGER", "RELATIONSHIP_OFFICER"])
  })

  it("is empty at the first stage, or while the category isn't known", () => {
    expect(earlierStages("RELATIONSHIP_OFFICER", "RETAIL")).toEqual([])
    expect(earlierStages("MCC", null)).toEqual([])
  })
})

describe("categoryFromStages", () => {
  it("reads the category from the current stage or any stage it has been at", () => {
    expect(categoryFromStages(loanWith("BRANCH_SUPERVISOR"))).toBe("RETAIL")
    expect(categoryFromStages(loanWith("CREDIT_ANALYST", [["HEAD_RETAIL", "CREDIT_ANALYST"]]))).toBe("RETAIL")
    expect(categoryFromStages(loanWith("MCC", [["HEAD_SME", "CREDIT_ANALYST"]]))).toBe("SME")
  })

  it("is null when only the shared stages have been seen", () => {
    expect(categoryFromStages(loanWith("RELATIONSHIP_OFFICER"))).toBeNull()
    expect(categoryFromStages(loanWith("MCC", [["CREDIT_ANALYST", "MCC"]]))).toBeNull()
  })
})

describe("hasReachedStep", () => {
  it("compares steps, so the retail and SME desks at the same step count alike", () => {
    expect(hasReachedStep({ stage: "TEAM_LEAD" }, "identity")).toBe(true)
    expect(hasReachedStep({ stage: "BRANCH_MANAGER" }, "identity")).toBe(true)
    expect(hasReachedStep({ stage: "BRANCH_MANAGER" }, "review")).toBe(false)
    expect(hasReachedStep({ stage: "MCC" }, "analysis")).toBe(true)
  })
})

describe("skipsCreditAnalyst", () => {
  it("sends amounts up to the assessment amount straight to MCC, and nothing when it isn't set", () => {
    expect(skipsCreditAnalyst("1500000.00", "1500000.00")).toBe(true)
    expect(skipsCreditAnalyst("900000.00", "1500000.00")).toBe(true)
    expect(skipsCreditAnalyst("1500000.01", "1500000.00")).toBe(false)
    expect(skipsCreditAnalyst("100.00", null)).toBe(false)
  })
})

describe("isSupervisorAssessed", () => {
  const atSupervisor = { stage: "HEAD_RETAIL" as const, stage_actions: [], amount: "1800000.00" }

  it("hands a small retail application's assessment to the branch supervisor once it reaches them", () => {
    expect(isSupervisorAssessed(atSupervisor, "2000000.00")).toBe(true)
    expect(isSupervisorAssessed({ ...atSupervisor, amount: "2500000.00" }, "2000000.00")).toBe(false)
    expect(isSupervisorAssessed(atSupervisor, null)).toBe(false)
    expect(isSupervisorAssessed({ ...atSupervisor, stage: "BRANCH_MANAGER" }, "2000000.00")).toBe(false)
  })
})
