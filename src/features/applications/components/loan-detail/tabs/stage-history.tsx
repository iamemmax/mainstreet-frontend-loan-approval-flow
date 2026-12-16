"use client"

import { BadgeCheck, Banknote, ChevronsUp, CircleCheck, CircleX, Send, Undo2 } from "lucide-react"
import type { ReactNode } from "react"
import { Timeline } from "@/components/shared/timeline"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanStageAction } from "@/features/api/types/loans/loans.types"
import { Section } from "../../detail/ui"
import { nameOf } from "../format"

/** Each kind of move's icon in the timeline. */
const ACTION_ICON: Record<LoanStageAction["action"], ReactNode> = {
  ADVANCE: <Send aria-hidden />,
  RETURN: <Undo2 aria-hidden />,
  MCC_RECOMMENDATION: <ChevronsUp aria-hidden />,
  FINAL_APPROVAL: <BadgeCheck aria-hidden />,
  APPLICANT_ACCEPT: <CircleCheck aria-hidden />,
  APPLICANT_DECLINE: <CircleX aria-hidden />,
  DISBURSE: <Banknote aria-hidden />,
}

/** A stage's name, with the MCC level when there is one: "MCC level 2". */
function stageName(stage: LoanStageAction["from_stage"], mccLevel: number | null) {
  if (stage === "MCC" && mccLevel) return `MCC level ${mccLevel}`
  return LOAN_STAGE_LABELS[stage]
}

/** "Branch manager → Relationship officer", or what the applicant did with the offer. */
function moveTitle(action: LoanStageAction) {
  if (action.action === "APPLICANT_ACCEPT") return "Applicant accepted the offer"
  if (action.action === "APPLICANT_DECLINE") return "Applicant declined the offer"
  if (action.action === "DISBURSE") return "Disbursed"
  const from = stageName(action.from_stage, action.from_mcc_stage)
  return `${from} → ${stageName(action.to_stage, action.to_mcc_stage)}`
}

/** Who made the move: the applicant answers the offer themselves, by email. */
function actorName(move: LoanStageAction) {
  if (move.action === "APPLICANT_ACCEPT" || move.action === "APPLICANT_DECLINE") return "Applicant"
  return move.performed_by ? nameOf(move.performed_by) : "System"
}

/** Every move between stages, newest first, with its note. Where it stands now is in the summary card above. */
export function StageHistory({ loan }: { loan: LoanDetail }) {
  const moves = [...loan.stage_actions].reverse()
  return (
    <Section title="Stage history">
      {moves.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Not moved yet: it&apos;s been with the relationship officer since it was booked.
        </p>
      ) : (
        <Timeline
          items={moves.map((move) => ({
            id: move.id,
            at: move.created_at,
            title: moveTitle(move),
            actor: actorName(move),
            description: move.reason || undefined,
            icon: ACTION_ICON[move.action],
          }))}
        />
      )}
    </Section>
  )
}
