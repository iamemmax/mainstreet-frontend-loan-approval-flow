import { LOAN_STAGES } from "@/features/api/schemas/loans/loans.schema"
import type {
  LoanDetail,
  LoanListItem,
  LoanStage,
  LoanStageAction,
  LoanStatus,
} from "@/features/api/types/loans/loans.types"
import type { StaffRole } from "@/features/api/types/users/users.types"

/*
 * Each stage is named after the role that works it, so an application is "mine" when its stage is my role. The rules
 * below say what that role may do there, as the backend allows it.
 */

/** These stages send on with advance/. MCC sends on only from level 3, to BCC (see `loanAccess`). */
const ADVANCES_FROM: readonly LoanStage[] = [
  "RELATIONSHIP_OFFICER",
  "BRANCH_MANAGER",
  "TEAM_LEAD",
  "BRANCH_SUPERVISOR",
  "HEAD_RETAIL",
  "HEAD_SME",
  "CREDIT_ANALYST",
]
/**
 * Every stage after the relationship officer can send it back, to any earlier stage of its flow. At pending approval
 * only the approver holds it, once the applicant declines (see `isFinalApprover`).
 */
const RETURNS_FROM: readonly LoanStage[] = [
  "BRANCH_MANAGER",
  "TEAM_LEAD",
  "BRANCH_SUPERVISOR",
  "HEAD_RETAIL",
  "HEAD_SME",
  "CREDIT_ANALYST",
  "MCC",
  "BCC",
  "PENDING_APPROVAL",
]
/** The identity checks are run by the branch manager (retail) or the team lead (SME). */
const CHECKS_RUN_AT: readonly LoanStage[] = ["BRANCH_MANAGER", "TEAM_LEAD"]
/**
 * The credit assessment is the credit analyst's, or the branch supervisor's (head retail) for an application small
 * enough to skip the analyst (see `LoanAccessOptions`).
 */
const ANALYSED_AT: readonly LoanStage[] = ["CREDIT_ANALYST"]
/** Counter offers are made (and deleted, while not sent) by the credit analyst, MCC and BCC, at their stage. */
const COUNTER_OFFERS_AT: readonly LoanStage[] = ["CREDIT_ANALYST", "MCC", "BCC"]
/** Only the relationship officer edits an application, so only while it's with them. */
const EDITABLE_AT: readonly LoanStage[] = ["RELATIONSHIP_OFFICER"]
/** The statuses an application can still be worked on in. */
const OPEN_STATUSES: readonly LoanStatus[] = ["ACTIVE", "PENDING_APPROVAL"]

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
  BCC: "the BCC",
  PENDING_APPROVAL: "the applicant",
  DISBURSEMENT: "disbursement",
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
  BCC: "Send to BCC",
  PENDING_APPROVAL: "Give final approval",
  DISBURSEMENT: "Send to disbursement",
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
  /** Record the credit assessment: the credit analyst at their stage, or the branch supervisor when they assess it. */
  canAssess: boolean
  /** Make or delete a counter offer: the credit analyst, MCC or BCC, at their stage. */
  canCounterOffer: boolean
  /** Recommend it to the next MCC level: MCC levels 1 and 2. */
  canRecommend: boolean
  /** Give the final approval, which emails the applicant the loan offer: MCC levels 2 and 3, and BCC. */
  canFinalApprove: boolean
  /** Pay it out: disbursement, once the applicant accepted the offer. */
  canDisburse: boolean
}

/** The fields access is worked out from. A list row has no MCC level or approver; those rules then can't apply. */
type AccessLoan = Pick<LoanListItem, "stage" | "status" | "relationship_officer" | "credit_analyst"> &
  Partial<Pick<LoanDetail, "mcc_stage" | "final_approval_stage" | "applicant_response">> & {
    /** The stage history; a list row has none, so the holder rule below can't apply there. */
    stage_actions?: Pick<LoanStageAction, "from_stage" | "to_stage" | "from_mcc_stage" | "performed_by">[]
  }

/** The signed-in user, as far as access goes. `mcc_level` is the MCC level of an MCC member. */
type AccessUser = { id: string; role: StaffRole; mcc_level?: number | null }

/**
 * Who holds an application that has been at its stage before: the user who last moved it out of that stage (at MCC,
 * out of that level), so a return goes back to them. Null on its first visit, when anyone of the role may take it.
 */
function returnedTo(loan: AccessLoan): string | null {
  const actions = loan.stage_actions ?? []
  for (let index = actions.length - 1; index >= 0; index--) {
    const action = actions[index]
    if (action.from_stage !== loan.stage) continue
    if (loan.stage === "MCC" && action.from_mcc_stage !== (loan.mcc_stage ?? null)) continue
    return action.performed_by?.id ?? null
  }
  return null
}

/**
 * True when the application is open and at this user's stage. Two stages are held by one person: the relationship
 * officer who booked it (or it was reassigned to), and the credit analyst who first worked on it (or it was reassigned
 * to); until an analyst holds it, any credit analyst may pick it up. At MCC only members of its level act on it, and at
 * pending approval only the approver, once the applicant declines (see `isFinalApprover`). Elsewhere, once it has been at the stage
 * before, only the user who moved it on from there holds it (see `returnedTo`).
 */
export function isAtUsersStage(loan: AccessLoan, user: AccessUser): boolean {
  if (!OPEN_STATUSES.includes(loan.status)) return false
  if (loan.stage === "PENDING_APPROVAL") return isFinalApprover(loan, user)
  if (loan.stage !== user.role) return false
  if (loan.stage === "RELATIONSHIP_OFFICER") return loan.relationship_officer.id === user.id
  if (loan.stage === "CREDIT_ANALYST") return loan.credit_analyst === null || loan.credit_analyst.id === user.id
  if (loan.stage === "MCC" && loan.mcc_stage && user.mcc_level !== loan.mcc_stage) return false
  const holderId = returnedTo(loan)
  return holderId === null || holderId === user.id
}

/**
 * True when the user may act on an application waiting at pending approval. The offer is with the applicant until they
 * answer, and an accepted one moves on to disbursement, so it only comes back once they decline. Then the role that gave
 * the final approval returns or cancels it (on a list row, where that isn't known, any MCC or BCC member), and at MCC
 * only members of the level that approved it.
 */
function isFinalApprover(loan: AccessLoan, user: AccessUser): boolean {
  if (loan.applicant_response !== "DECLINED") return false
  const approverRole = loan.final_approval_stage
  if (approverRole && user.role !== approverRole) return false
  if (!approverRole && user.role !== "MCC" && user.role !== "BCC") return false
  if (user.role !== "MCC") return true
  const approvingLevel = approvingMccLevel(loan)
  return approvingLevel === null || user.mcc_level === approvingLevel
}

/** The MCC level that gave the final approval, from the move into pending approval; null when it isn't recorded. */
function approvingMccLevel(loan: AccessLoan): number | null {
  const actions = loan.stage_actions ?? []
  for (let index = actions.length - 1; index >= 0; index--) {
    if (actions[index].to_stage === "PENDING_APPROVAL") return actions[index].from_mcc_stage ?? null
  }
  return null
}

/** What the loan itself can't say about access, worked out from the system constants. */
export interface LoanAccessOptions {
  /** The branch supervisor assesses it instead of the credit analyst, as its amount is within their limit. */
  supervisorAssesses?: boolean
}

/** True when the assessment is done at the application's current stage. */
function isAssessedAt(stage: LoanStage, { supervisorAssesses = false }: LoanAccessOptions): boolean {
  if (ANALYSED_AT.includes(stage)) return true
  return stage === "HEAD_RETAIL" && supervisorAssesses
}

/** What this user may do to the application. A signed-out user (null) may do nothing. */
export function loanAccess(loan: AccessLoan, user: AccessUser | null, options: LoanAccessOptions = {}): LoanAccess {
  const isMine = user !== null && isAtUsersStage(loan, user)
  const mccLevel = loan.stage === "MCC" ? (loan.mcc_stage ?? null) : null
  return {
    isMine,
    canEdit: isMine && EDITABLE_AT.includes(loan.stage),
    canAdvance: isMine && (ADVANCES_FROM.includes(loan.stage) || mccLevel === 3),
    canReturn: isMine && RETURNS_FROM.includes(loan.stage),
    canCancel: isMine,
    canRunChecks: isMine && CHECKS_RUN_AT.includes(loan.stage),
    canAssess: isMine && isAssessedAt(loan.stage, options),
    canCounterOffer: isMine && COUNTER_OFFERS_AT.includes(loan.stage),
    canRecommend: isMine && (mccLevel === 1 || mccLevel === 2),
    canFinalApprove: isMine && (mccLevel === 2 || mccLevel === 3 || loan.stage === "BCC"),
    canDisburse: isMine && loan.stage === "DISBURSEMENT",
  }
}

/** The stage a role works, since each stage is named after its role; null for the system administrator. */
export function stageOfRole(role: StaffRole): LoanStage | null {
  return (LOAN_STAGES as readonly string[]).includes(role) ? (role as LoanStage) : null
}
