import type { LoanListItem, LoanStage } from "@/features/api/types/loans/loans.types"
import type { StaffRole } from "@/features/api/types/users/users.types"

/**
 * The role that works an application at each stage, as the API enforces it. Disbursement has no actions in the API
 * yet, so nobody can change an application there.
 */
const STAGE_OWNER: Partial<Record<LoanStage, StaffRole>> = {
  APPLICATION: "RELATIONSHIP_OFFICER",
  VERIFICATION: "CREDIT_MANAGER",
  ASSESSMENT: "CREDIT_ANALYST",
  APPROVAL: "HEAD_OF_CREDIT",
  OFFER: "FINAL_APPROVAL",
}

/**
 * Stages an application can be sent on from, and sent back from. From verification the credit manager sends it on
 * only once the checks are done, and from approval only once any counter offer is accepted; the page checks those.
 */
const ADVANCES_FROM: readonly LoanStage[] = ["APPLICATION", "VERIFICATION", "ASSESSMENT", "APPROVAL"]
/** Checks run in verification, by the credit manager who holds it. */
const CHECKS_RUN_AT: readonly LoanStage[] = ["VERIFICATION"]
/** The credit assessment is recorded in assessment, by the credit analyst who holds it. */
const ASSESSED_AT: readonly LoanStage[] = ["ASSESSMENT"]
/** Only the relationship officer edits an application, so only while it's with them. */
const EDITABLE_AT: readonly LoanStage[] = ["APPLICATION"]
const RETURNS_FROM: readonly LoanStage[] = ["VERIFICATION", "ASSESSMENT", "APPROVAL", "OFFER"]
/** Counter offers are made by the credit analyst at assessment and the head of credit at approval. */
const COUNTER_OFFERS_AT: readonly LoanStage[] = ["ASSESSMENT", "APPROVAL"]
/** Only the head of credit sends a counter offer, at approval. */
const COUNTER_OFFERS_SENT_AT: readonly LoanStage[] = ["APPROVAL"]

/** Who holds an application at each stage, for "With a credit manager". */
export const STAGE_HOLDER: Record<LoanStage, string> = {
  APPLICATION: "the relationship officer",
  VERIFICATION: "a credit manager",
  ASSESSMENT: "a credit analyst",
  APPROVAL: "the head of credit",
  OFFER: "final approval",
  DISBURSEMENT: "finance",
}

/** The send-on button for each stage it goes to, named after who gets it: "Send to analyst". */
export const SEND_TO_LABEL: Record<LoanStage, string> = {
  APPLICATION: "Send to officer",
  VERIFICATION: "Send to credit manager",
  ASSESSMENT: "Send to analyst",
  APPROVAL: "Send to head of credit",
  OFFER: "Send to final approval",
  DISBURSEMENT: "Send to finance",
}

/** What the signed-in user may do to one application. Everything is false when it isn't at their stage. */
export interface LoanAccess {
  /** It's at this user's stage, so they can work on it. */
  isMine: boolean
  canEdit: boolean
  canAdvance: boolean
  canReturn: boolean
  canCancel: boolean
  /** Run the verification checks: the credit manager, at verification. */
  canRunChecks: boolean
  /** Record the credit assessment: the credit analyst, at assessment. */
  canAssess: boolean
  /** Make or delete a counter offer: the credit analyst at assessment, the head of credit at approval. */
  canCounterOffer: boolean
  /** Send a counter offer to the applicant: the head of credit, at approval. */
  canSendCounterOffer: boolean
}

type AccessLoan = Pick<LoanListItem, "stage" | "status" | "relationship_officer">

/** True when the application is active and at this user's stage. At APPLICATION, only the officer who booked it. */
export function isAtUsersStage(loan: AccessLoan, user: { id: string; role: StaffRole }): boolean {
  if (loan.status !== "ACTIVE") return false
  if (STAGE_OWNER[loan.stage] !== user.role) return false
  if (loan.stage === "APPLICATION") return loan.relationship_officer.id === user.id
  return true
}

/** What this user may do to the application. A signed-out user (null) may do nothing. */
export function loanAccess(loan: AccessLoan, user: { id: string; role: StaffRole } | null): LoanAccess {
  const isMine = user !== null && isAtUsersStage(loan, user)
  return {
    isMine,
    canEdit: isMine && EDITABLE_AT.includes(loan.stage),
    canAdvance: isMine && ADVANCES_FROM.includes(loan.stage),
    canReturn: isMine && RETURNS_FROM.includes(loan.stage),
    canCancel: isMine,
    canRunChecks: isMine && CHECKS_RUN_AT.includes(loan.stage),
    canAssess: isMine && ASSESSED_AT.includes(loan.stage),
    canCounterOffer: isMine && COUNTER_OFFERS_AT.includes(loan.stage),
    canSendCounterOffer: isMine && COUNTER_OFFERS_SENT_AT.includes(loan.stage),
  }
}

/** The stage each role works on, if the API lets it act on any; null for view-only roles. */
export function stageOfRole(role: StaffRole): LoanStage | null {
  for (const [stage, owner] of Object.entries(STAGE_OWNER)) {
    if (owner === role) return stage as LoanStage
  }
  return null
}
