"use client"

import { Send, Undo2 } from "lucide-react"
import { Timeline } from "@/components/shared/timeline"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanStageAction } from "@/features/api/types/loans/loans.types"
import { Section } from "../../detail/ui"
import { nameOf } from "../format"

/** "Branch manager → Relationship officer". */
function moveTitle(action: LoanStageAction) {
  return `${LOAN_STAGE_LABELS[action.from_stage]} → ${LOAN_STAGE_LABELS[action.to_stage]}`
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
            actor: move.performed_by ? nameOf(move.performed_by) : "System",
            description: move.reason || undefined,
            icon: move.action === "RETURN" ? <Undo2 aria-hidden /> : <Send aria-hidden />,
          }))}
        />
      )}
    </Section>
  )
}
