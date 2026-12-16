import { categoryOfRole, isRoleFor, rolesFor } from "../role-options"

describe("roles by loan type", () => {
  it("lists each flow's roles, in the order applications reach them", () => {
    expect(rolesFor("RETAIL")).toEqual([
      "RELATIONSHIP_OFFICER",
      "BRANCH_MANAGER",
      "HEAD_RETAIL",
      "CREDIT_ANALYST",
      "MCC",
      "BCC",
      "DISBURSEMENT",
    ])
    expect(rolesFor("SME")).toEqual([
      "RELATIONSHIP_OFFICER",
      "TEAM_LEAD",
      "HEAD_SME",
      "CREDIT_ANALYST",
      "MCC",
      "BCC",
      "DISBURSEMENT",
    ])
  })

  it("keeps one-flow roles to their flow, and never offers the system administrator", () => {
    expect(isRoleFor("HEAD_RETAIL", "SME")).toBe(false)
    expect(isRoleFor("TEAM_LEAD", "RETAIL")).toBe(false)
    expect(isRoleFor("CREDIT_ANALYST", "SME")).toBe(true)
    expect(isRoleFor("SYSTEM_ADMINISTRATOR", "RETAIL")).toBe(false)
  })

  it("starts the picker on the role's own flow, retail for a role on both", () => {
    expect(categoryOfRole("HEAD_SME")).toBe("SME")
    expect(categoryOfRole("BRANCH_MANAGER")).toBe("RETAIL")
    expect(categoryOfRole("MCC")).toBe("RETAIL")
  })
})
