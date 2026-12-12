import type { StaffRole } from "@/features/api/types/users/users.types"

/** What a role brings with it beyond its name, shown under the role picker. The API refuses a role already taken. */
export const ROLE_NOTE: Partial<Record<StaffRole, string>> = {
  BRANCH_MANAGER: "A branch has one branch manager.",
  TEAM_LEAD: "A branch has one team lead.",
  HEAD_SME: "A branch has one head SME.",
  HEAD_RETAIL: "Becomes the branch supervisor of their branch's region. A region has only one.",
  MCC: "Starts at MCC level 1. You can change the level later.",
}
