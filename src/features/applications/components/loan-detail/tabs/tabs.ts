import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import type { StaffRole } from "@/features/api/types/users/users.types"
import { hasReachedStep } from "../../../utils/loan-route"

/** The sections of an API loan application's page, in order, named like the workflow application page's. */
export const LOAN_TABS = ["overview", "parties", "verification", "assessment", "offers", "letter", "activity"] as const

export type LoanTab = (typeof LOAN_TABS)[number]

export const LOAN_TAB_LABELS: Record<LoanTab, string> = {
  overview: "Overview",
  parties: "Applicant & parties",
  verification: "Verification",
  assessment: "Assessment",
  offers: "Counter offers",
  letter: "Offer letter",
  activity: "Activity",
}

/** Who reads the assessment: the analyst who writes it, and the MCC who decide on it. */
const CREDIT_ROLES: readonly StaffRole[] = ["CREDIT_ANALYST", "MCC"]

/** Who runs the identity checks: the branch manager (retail) and the team lead (SME). */
const IDENTITY_CHECKERS: readonly StaffRole[] = ["BRANCH_MANAGER", "TEAM_LEAD"]

/** True when this role reads the assessment: always for the credit roles, and for the branch supervisor who did it. */
function readsAssessment(role: StaffRole | undefined, supervisorAssesses: boolean): boolean {
  if (role === undefined) return false
  if (CREDIT_ROLES.includes(role)) return true
  return role === "HEAD_RETAIL" && supervisorAssesses
}

/**
 * The tabs this user sees. Verification is the identity checkers' work, so they always have it; the other roles after
 * them see it once the application has reached the identity check. Relationship officers book applications and don't
 * verify. Assessment is the credit analyst's, and the MCC who read their work; for an application
 * small enough to skip the analyst, the branch supervisor's. Counter offers start with the credit analyst, and everyone
 * can see them from then on. The offer letter is the credit admin's, once the application is with them.
 */
export function visibleLoanTabs(loan: LoanDetail, role: StaffRole | undefined, supervisorAssesses: boolean): LoanTab[] {
  const seesVerification =
    (role !== undefined && IDENTITY_CHECKERS.includes(role)) ||
    (role !== undefined && role !== "RELATIONSHIP_OFFICER" && hasReachedStep(loan, "identity"))
  const seesCredit = readsAssessment(role, supervisorAssesses)
  return LOAN_TABS.filter((tab) => {
    if (tab === "verification") return seesVerification
    if (tab === "assessment") return seesCredit
    if (tab === "offers") return hasReachedStep(loan, "analysis")
    if (tab === "letter") return role === "CREDIT_ADMIN" && loan.stage === "CREDIT_ADMIN"
    return true
  })
}

/**
 * The appraisal sheet, inside Assessment, from the analyst's stage on: the credit analyst fills it in, and the MCC
 * read it before deciding. The branch supervisor who assesses an application has it from their own stage.
 */
export function seesCreditAnalysis(
  loan: LoanDetail,
  role: StaffRole | undefined,
  supervisorAssesses: boolean,
): boolean {
  if (role === "HEAD_RETAIL") return supervisorAssesses
  return role !== undefined && CREDIT_ROLES.includes(role) && (hasReachedStep(loan, "analysis") || supervisorAssesses)
}
