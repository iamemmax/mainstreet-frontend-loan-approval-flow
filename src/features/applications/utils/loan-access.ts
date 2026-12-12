import { LOAN_STAGES } from "@/features/api/schemas/loans/loans.schema"
import type { LoanListItem, LoanStage } from "@/features/api/types/loans/loans.types"
import type { StaffRole } from "@/features/api/types/users/users.types"

/*
 * Each stage is named after the role that works it, so an application is "mine" when its stage is my role. The rules
 * below say what that role may do there, as the backend allows it.
 */

/** Every stage but MCC sends on. MCC votes instead: the votes are recorded but don't move the application. */
const ADVANCES_FROM: readonly LoanStage[] = [
  "RELATIONSHIP_OFFICER",
  "BRANCH_MANAGER",
  "TEAM_LEAD",
  "BRANCH_SUPERVISOR",
  "HEAD_RETAIL",
  "HEAD_SME",
  "CREDIT_ANALYST",
]
/** Every stage after the relationship officer can send it back, to any earlier stage of its flow. */
const RETURNS_FROM: readonly LoanStage[] = [
  "BRANCH_MANAGER",
  "TEAM_LEAD",
  "BRANCH_SUPERVISOR",
  "HEAD_RETAIL",
  "HEAD_SME",
  "CREDIT_ANALYST",
  "MCC",
]
/** The identity checks are run by the branch manager (retail) or the team lead (SME). */
const CHECKS_RUN_AT: readonly LoanStage[] = ["BRANCH_MANAGER", "TEAM_LEAD"]
/** The credit assessment and counter offers are the credit analyst's. */
const ANALYSED_AT: readonly LoanStage[] = ["CREDIT_ANALYST"]
/** Only the relationship officer edits an application, so only while it's with them. */
const EDITABLE_AT: readonly LoanStage[] = ["RELATIONSHIP_OFFICER"]
/** MCC members vote, each once, and may change their vote while it's still at MCC. */
const VOTES_AT: readonly LoanStage[] = ["MCC"]

/** Who holds an application at each stage, for "With the branch manager". */
export const STAGE_HOLDER: Record<LoanStage, string> = {
  RELATIONSHIP_OFFICER: "the relationship officer",
  BRANCH_MANAGER: "the branch manager",
  TEAM_LEAD: "the team lead",
  BRANCH_SUPERVISOR: "the branch supervisor",
  HEAD_RETAIL: "the branch supervisor",
  HEAD_SME: "the head SME",
  CREDIT_ANALYST: "a credit analyst",
  MCC: "the MCC",
}

/** The send-on button for each stage it goes to, named after who gets it: "Send to credit analyst". */
export const SEND_TO_LABEL: Record<LoanStage, string> = {
  RELATIONSHIP_OFFICER: "Send to relationship officer",
  BRANCH_MANAGER: "Send to branch manager",
  TEAM_LEAD: "Send to team lead",
  BRANCH_SUPERVISOR: "Send to branch supervisor",
  HEAD_RETAIL: "Send to branch supervisor",
  HEAD_SME: "Send to head SME",
  CREDIT_ANALYST: "Send to credit analyst",
  MCC: "Send to MCC",
}

/** What the signed-in user may do to one application. Everything is false when it isn't at their stage. */
export interface LoanAccess {
  /** It's at this user's stage, so they can work on it. */
  isMine: boolean
  canEdit: boolean
  canAdvance: boolean
  canReturn: boolean
  canCancel: boolean
  /** Run the identity checks: the branch manager (retail) or team lead (SME), at their stage. */
  canRunChecks: boolean
  /** Record the credit assessment: the credit analyst, at their stage. */
  canAssess: boolean
  /** Make, change or delete a counter offer: the credit analyst, at their stage. */
  canCounterOffer: boolean
  /** Send a counter offer to the applicant: the credit analyst, at their stage. */
  canSendCounterOffer: boolean
  /** Cast or change a vote: MCC members, at MCC. */
  canVote: boolean
}

type AccessLoan = Pick<LoanListItem, "stage" | "status" | "relationship_officer" | "credit_analyst">

/**
 * True when the application is active and at this user's stage. Two stages are held by one person: the relationship
 * officer who booked it (or it was reassigned to), and the credit analyst who first worked on it (or it was reassigned
 * to); until an analyst holds it, any credit analyst may pick it up.
 */
export function isAtUsersStage(loan: AccessLoan, user: { id: string; role: StaffRole }): boolean {
  if (loan.status !== "ACTIVE") return false
  if (loan.stage !== user.role) return false
  if (loan.stage === "RELATIONSHIP_OFFICER") return loan.relationship_officer.id === user.id
  if (loan.stage === "CREDIT_ANALYST") return loan.credit_analyst === null || loan.credit_analyst.id === user.id
  return true
}

/** What this user may do to the application. A signed-out user (null) may do nothing. */
export function loanAccess(loan: AccessLoan, user: { id: string; role: StaffRole } | null): LoanAccess {
  const isMine = user !== null && isAtUsersStage(loan, user)
  const isAnalysis = isMine && ANALYSED_AT.includes(loan.stage)
  return {
    isMine,
    canEdit: isMine && EDITABLE_AT.includes(loan.stage),
    canAdvance: isMine && ADVANCES_FROM.includes(loan.stage),
    canReturn: isMine && RETURNS_FROM.includes(loan.stage),
    canCancel: isMine,
    canRunChecks: isMine && CHECKS_RUN_AT.includes(loan.stage),
    canAssess: isAnalysis,
    canCounterOffer: isAnalysis,
    canSendCounterOffer: isAnalysis,
    canVote: isMine && VOTES_AT.includes(loan.stage),
  }
}

/** The stage a role works, since each stage is named after its role; null for the system administrator. */
export function stageOfRole(role: StaffRole): LoanStage | null {
  return (LOAN_STAGES as readonly string[]).includes(role) ? (role as LoanStage) : null
}
