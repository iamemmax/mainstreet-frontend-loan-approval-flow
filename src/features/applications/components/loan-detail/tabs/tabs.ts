import { LOAN_STAGES } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import type { StaffRole } from "@/features/api/types/users/users.types"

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

/** Who reads the credit report and the assessment: the analyst who writes it, and the approvers after them. */
const CREDIT_ROLES: readonly StaffRole[] = ["CREDIT_ANALYST", "HEAD_OF_CREDIT", "FINAL_APPROVAL"]

/** True once the application has reached this stage or gone past it. */
function hasReached(loan: LoanDetail, stage: LoanDetail["stage"]) {
  return LOAN_STAGES.indexOf(loan.stage) >= LOAN_STAGES.indexOf(stage)
}

/**
 * The tabs this user sees. Verification is the credit manager's work, so they always have it; the roles after them
 * see it once the application has reached verification. Relationship officers book applications and don't verify.
 * Credit history and Assessment are the credit analyst's, and the approvers who read their work. Counter offers start
 * at assessment, and everyone can see them from then on. Approval votes appear once it reaches final approval.
 */
export function visibleLoanTabs(loan: LoanDetail, role: StaffRole | undefined): LoanTab[] {
  const seesVerification =
    role === "CREDIT_MANAGER" ||
    (role !== undefined && role !== "RELATIONSHIP_OFFICER" && hasReached(loan, "VERIFICATION"))
  const seesCredit = role !== undefined && CREDIT_ROLES.includes(role)
  return LOAN_TABS.filter((tab) => {
    if (tab === "verification") return seesVerification
    if (tab === "credit" || tab === "assessment") return seesCredit
    if (tab === "offers") return hasReached(loan, "ASSESSMENT")
    if (tab === "votes") return hasReached(loan, "APPROVAL")
    return true
  })
}
