import type { ApplicationStatus } from "@/features/applications/schemas/status"
import type { Role } from "./roles"

export interface RoleProfile {
  /** Steps before approval this team owns; they see every application at these statuses. Approval stages come from the workflow. */
  owns: readonly ApplicationStatus[]
  /** Sees the verification checks on an application. Relationship officers capture, they don't verify. */
  seesVerification: boolean
}

/** Everything that differs by role, apart from permissions, in one place. */
export const ROLE_PROFILE: Record<Role, RoleProfile> = {
  relationship_officer: {
    owns: [],
    seesVerification: false,
  },
  credit_analyst: {
    owns: ["in_assessment"],
    seesVerification: true,
  },
  credit_manager: {
    // Verification is part of the credit manager's job: submitted files land on their desk.
    owns: ["submitted", "in_verification"],
    seesVerification: true,
  },
  final_approver: {
    owns: [],
    seesVerification: true,
  },
  finance_officer: {
    owns: ["offer_accepted", "ready_for_disbursement"],
    seesVerification: true,
  },
  head_of_credit: {
    owns: [],
    seesVerification: true,
  },
  auditor: {
    owns: [],
    seesVerification: true,
  },
  admin: {
    owns: [],
    seesVerification: true,
  },
}
