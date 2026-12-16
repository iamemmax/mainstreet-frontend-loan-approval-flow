import type { Tone } from "@/components/shared/tone"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanStage, LoanStageAction } from "@/features/api/types/loans/loans.types"
import { nameOf, titleCase } from "../../format"

/** One line of the sign-off table: who, in what role, what they decided, for how much, and when. */
export interface SignOff {
  key: string
  designation: string
  who: string | null
  /** e.g. "Recommended, sent on", "Final approval". */
  decision: string
  tone: Tone
  /** Naira; null when the role doesn't put a figure on it. */
  amount: number | null
  note: string
  /** ISO date-time; null while it's waiting. */
  at: string | null
}

/** The move that sent the application on from a stage, if it has left it. */
export function sentOnFrom(loan: Pick<LoanDetail, "stage_actions">, stage: LoanStage) {
  return loan.stage_actions.filter((action) => action.from_stage === stage && action.action === "ADVANCE").at(-1)
}

/** Where a stage's desk stands: sent it on, has it now, or hasn't had it yet. */
function stageDecision(hasSentOn: boolean, hasReached: boolean): string {
  if (hasSentOn) return "Recommended, sent on"
  if (hasReached) return "With them now"
  return "Not reached"
}

/** A stage's sign-off: who sent the application on from it, or where it stands until they do. */
export function stageSignOff(
  loan: LoanDetail,
  stage: LoanStage,
  route: readonly LoanStage[],
  amount: number | null,
): SignOff {
  const move = sentOnFrom(loan, stage)
  const reached = route.indexOf(loan.stage) >= route.indexOf(stage)
  return {
    key: stage,
    designation: LOAN_STAGE_LABELS[stage],
    who: move?.performed_by ? titleCase(nameOf(move.performed_by)) : null,
    decision: stageDecision(Boolean(move), reached),
    tone: move ? "success" : "neutral",
    amount: move ? amount : null,
    note: move?.reason ?? "",
    at: move?.created_at ?? null,
  }
}

/** "MCC level 2" for an MCC move with its level, otherwise the stage's name. */
function deskName(stage: LoanStage, mccLevel: number | null): string {
  if (stage === "MCC" && mccLevel) return `MCC level ${mccLevel}`
  return LOAN_STAGE_LABELS[stage]
}

/** What a committee or applicant move decided, or null for a move that isn't one. */
function committeeDecision(action: LoanStageAction): { designation: string; decision: string; tone: Tone } | null {
  const desk = deskName(action.from_stage, action.from_mcc_stage)
  if (action.action === "MCC_RECOMMENDATION") {
    return { designation: desk, decision: `Recommended to level ${action.to_mcc_stage ?? ""}`.trim(), tone: "success" }
  }
  if (action.action === "ADVANCE" && action.from_stage === "MCC") {
    return { designation: desk, decision: "Sent to BCC", tone: "success" }
  }
  if (action.action === "FINAL_APPROVAL") return { designation: desk, decision: "Final approval", tone: "success" }
  if (action.action === "APPLICANT_ACCEPT") {
    return { designation: "Applicant", decision: "Accepted the offer", tone: "success" }
  }
  if (action.action === "APPLICANT_DECLINE") {
    return { designation: "Applicant", decision: "Declined the offer", tone: "danger" }
  }
  return null
}

/** The MCC levels', BCC's and the applicant's decisions, oldest first, from the stage history. */
export function committeeSignOffs(loan: LoanDetail): SignOff[] {
  const rows: SignOff[] = []
  for (const action of loan.stage_actions) {
    const outcome = committeeDecision(action)
    if (!outcome) continue
    rows.push({
      key: action.id,
      ...outcome,
      who: outcome.designation === "Applicant" || !action.performed_by ? null : titleCase(nameOf(action.performed_by)),
      amount: null,
      note: action.reason,
      at: action.created_at,
    })
  }
  return rows
}
