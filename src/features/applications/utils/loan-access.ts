import type { LoanListItem, LoanStage } from "@/features/api/types/loans/loans.types"
import type { StaffRole } from "@/features/api/types/users/users.types"

/**
 * The role that works an application at each stage, as the backend's LoanStage assigns them: the head of credit at
 * offer, final approval at approval, finance at disbursement.
 */
const STAGE_OWNER: Partial<Record<LoanStage, StaffRole>> = {
  APPLICATION: "RELATIONSHIP_OFFICER",
  VERIFICATION: "CREDIT_MANAGER",
  ASSESSMENT: "CREDIT_ANALYST",
  OFFER: "HEAD_OF_CREDIT",
  APPROVAL: "FINAL_APPROVAL",
  DISBURSEMENT: "FINANCE_MANAGER",
}

/**
 * Stages an application can be sent on from, and sent back from. From verification the credit manager sends it on
 * only once the checks are done, and from offer only once any counter offer is accepted; the page checks those.
 * The API has no next stage after approval yet (409), so final approval votes, returns or cancels instead. Finance has
 * no actions on it yet.
 */
const ADVANCES_FROM: readonly LoanStage[] = ["APPLICATION", "VERIFICATION", "ASSESSMENT", "OFFER"]
/** Checks run in verification, by the credit manager who holds it. */
const CHECKS_RUN_AT: readonly LoanStage[] = ["VERIFICATION"]
/** The credit assessment is recorded in assessment, by the credit analyst who holds it. */
const ASSESSED_AT: readonly LoanStage[] = ["ASSESSMENT"]
/** Only the relationship officer edits an application, so only while it's with them. */
const EDITABLE_AT: readonly LoanStage[] = ["APPLICATION"]
const RETURNS_FROM: readonly LoanStage[] = ["VERIFICATION", "ASSESSMENT", "OFFER", "APPROVAL"]
/** An application can be cancelled at any stage before the money moves. */
const CANCELS_AT: readonly LoanStage[] = ["APPLICATION", "VERIFICATION", "ASSESSMENT", "OFFER", "APPROVAL"]
/** Counter offers are made by the credit analyst at assessment and the head of credit at offer. */
const COUNTER_OFFERS_AT: readonly LoanStage[] = ["ASSESSMENT", "OFFER"]
/** Only the head of credit sends a counter offer, at offer. */
const COUNTER_OFFERS_SENT_AT: readonly LoanStage[] = ["OFFER"]
/** Final approval users vote at approval, each once; a vote can be changed while it's still there. */
const VOTES_AT: readonly LoanStage[] = ["APPROVAL"]

/** Who holds an application at each stage, for "With a credit manager". */
export const STAGE_HOLDER: Record<LoanStage, string> = {
  APPLICATION: "the relationship officer",
  VERIFICATION: "a credit manager",
  ASSESSMENT: "a credit analyst",
  OFFER: "the head of credit",
  APPROVAL: "final approval",
  DISBURSEMENT: "finance",
}

/** The send-on button for each stage it goes to, named after who gets it: "Send to analyst". */
export const SEND_TO_LABEL: Record<LoanStage, string> = {
  APPLICATION: "Send to officer",
  VERIFICATION: "Send to credit manager",
  ASSESSMENT: "Send to analyst",
  OFFER: "Send to head of credit",
  APPROVAL: "Send to final approval",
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
  /** Make or delete a counter offer: the credit analyst at assessment, the head of credit at offer. */
  canCounterOffer: boolean
  /** Send a counter offer to the applicant: the head of credit, at offer. */
  canSendCounterOffer: boolean
  /** Cast or change a final approval vote: final approval, at approval. */
  canVote: boolean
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
    canCancel: isMine && CANCELS_AT.includes(loan.stage),
    canRunChecks: isMine && CHECKS_RUN_AT.includes(loan.stage),
    canAssess: isMine && ASSESSED_AT.includes(loan.stage),
    canCounterOffer: isMine && COUNTER_OFFERS_AT.includes(loan.stage),
    canSendCounterOffer: isMine && COUNTER_OFFERS_SENT_AT.includes(loan.stage),
    canVote: isMine && VOTES_AT.includes(loan.stage),
  }
}

/** The stage each role works on, if the API lets it act on any; null for view-only roles. */
export function stageOfRole(role: StaffRole): LoanStage | null {
  for (const [stage, owner] of Object.entries(STAGE_OWNER)) {
    if (owner === role) return stage as LoanStage
  }
  return null
}
