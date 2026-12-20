import type { LoanProductCategory } from "@/features/api/types/loan-products/loan-products.types"
import { STAFF_ROLES } from "@/features/api/schemas/users/users.schema"
import type { LoanStage } from "@/features/api/types/loans/loans.types"
import type { StaffRole } from "@/features/api/types/users/users.types"
import { LOAN_ROUTES } from "@/features/applications/utils/loan-route"

/**
 * The roles that work on one loan type, in the order applications reach them. Each stage of a route is named after
 * its role, so the route is the list: retail has the branch manager and head retail; SME the team lead
 * and head SME. The relationship officer, credit analyst, MCC, BCC and credit admin work on both.
 */
export function rolesFor(category: LoanProductCategory): readonly StaffRole[] {
  return LOAN_ROUTES[category].filter(isStaffRole)
}

/** True for a stage that is also a role. */
function isStaffRole(stage: LoanStage): stage is LoanStage & StaffRole {
  return (STAFF_ROLES as readonly string[]).includes(stage)
}

/** True when the role works on that loan type. */
export function isRoleFor(role: StaffRole, category: LoanProductCategory): boolean {
  return rolesFor(category).includes(role)
}

/** The loan type to start the picker on: the one the role belongs to, or retail for a role on both. */
export function categoryOfRole(role: StaffRole): LoanProductCategory {
  return isRoleFor(role, "RETAIL") ? "RETAIL" : "SME"
}
