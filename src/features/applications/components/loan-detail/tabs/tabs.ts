import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import type { StaffRole } from "@/features/api/types/users/users.types"
import { hasReachedStep } from "../../../utils/loan-route"

/** The sections of an API loan application's page, in order, named like the workflow application page's. */
export const LOAN_TABS = [
  "overview",
  "parties",
  "verification",
  "credit",
  "assessment",
  "offers",
  "votes",
  "activity",
] as const

export type LoanTab = (typeof LOAN_TABS)[number]

export const LOAN_TAB_LABELS: Record<LoanTab, string> = {
  overview: "Overview",
  parties: "Applicant & parties",
  verification: "Verification",
  credit: "Credit history",
  assessment: "Assessment",
  offers: "Counter offers",
  votes: "Votes",
  activity: "Activity",
}

/** Who reads the credit report and the assessment: the analyst who writes it, and the MCC who decide on it. */
const CREDIT_ROLES: readonly StaffRole[] = ["CREDIT_ANALYST", "MCC"]

/** Who runs the identity checks: the branch manager (retail) and the team lead (SME). */
const IDENTITY_CHECKERS: readonly StaffRole[] = ["BRANCH_MANAGER", "TEAM_LEAD"]

/**
 * The tabs this user sees. Verification is the identity checkers' work, so they always have it; the other roles after
 * them see it once the application has reached the identity check. Relationship officers book applications and don't
 * verify. Credit history and Assessment are the credit analyst's, and the MCC who read their work. Counter offers start
 * with the credit analyst, and everyone can see them from then on. Votes appear once it reaches MCC.
 */
export function visibleLoanTabs(loan: LoanDetail, role: StaffRole | undefined): LoanTab[] {
  const seesVerification =
    (role !== undefined && IDENTITY_CHECKERS.includes(role)) ||
    (role !== undefined && role !== "RELATIONSHIP_OFFICER" && hasReachedStep(loan, "identity"))
  const seesCredit = role !== undefined && CREDIT_ROLES.includes(role)
  return LOAN_TABS.filter((tab) => {
    if (tab === "verification") return seesVerification
    if (tab === "credit" || tab === "assessment") return seesCredit
    if (tab === "offers") return hasReachedStep(loan, "analysis")
    if (tab === "votes") return hasReachedStep(loan, "committee")
    return true
  })
}

/**
 * The appraisal sheet, inside Assessment, from the analyst's stage on: the credit analyst fills it in, and the MCC
 * read it before voting.
 */
export function seesCreditAnalysis(loan: LoanDetail, role: StaffRole | undefined): boolean {
  return role !== undefined && CREDIT_ROLES.includes(role) && hasReachedStep(loan, "analysis")
}
