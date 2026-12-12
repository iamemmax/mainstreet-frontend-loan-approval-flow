"use client"

import { Send, Undo2 } from "lucide-react"
import { Timeline } from "@/components/shared/timeline"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanStage, LoanStageAction } from "@/features/api/types/loans/loans.types"
import { cn } from "@/lib/utils"
import { useLoanRoute } from "../../../hooks/use-loan-route"
import { LOAN_ROUTES } from "../../../utils/loan-route"
import { Section } from "../../detail/ui"
import { nameOf } from "../format"

type StageState = "done" | "current" | "cancelled" | "upcoming"

/**
 * Done before the current stage, current at it, upcoming after, by place on the application's route. A cancelled
 * application stops where it was.
 */
function stageState(stage: LoanStage, loan: LoanDetail, route: readonly LoanStage[]): StageState {
  const index = route.indexOf(stage)
  const current = route.indexOf(loan.stage)
  if (index < current) return "done"
  if (index > current) return "upcoming"
  return loan.status === "CANCELLED" ? "cancelled" : "current"
}

/** The bar's colour for each state. */
const BAR: Record<StageState, string> = {
  done: "bg-primary",
  current: "bg-primary/45",
  cancelled: "bg-destructive",
  upcoming: "bg-muted",
}

/**
 * The application's stages as one bar, each labelled (six for retail, five for SME); on phones, one line names the
 * current stage instead.
 */
function StageTrack({ loan }: { loan: LoanDetail }) {
  const { category } = useLoanRoute(loan)
  // Until the category is known, the SME route stands in: it holds the stages both share.
  const route = category ? LOAN_ROUTES[category] : LOAN_ROUTES.SME
  return (
    <div>
      <ol
        aria-label="Stages"
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${route.length}, minmax(0, 1fr))` }}
      >
        {route.map((stage) => {
          const state = stageState(stage, loan, route)
          return (
            <li key={stage} aria-current={state === "current" ? "step" : undefined} className="min-w-0">
              <span aria-hidden className={cn("block h-1.5 rounded-full", BAR[state])} />
              <span
                title={LOAN_STAGE_LABELS[stage]}
                className={cn(
                  "mt-2 hidden truncate text-xs sm:block",
                  state === "upcoming" ? "text-muted-foreground" : "font-medium",
                  state === "cancelled" && "text-destructive",
                )}
              >
                {LOAN_STAGE_LABELS[stage]}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-2 text-xs text-muted-foreground sm:hidden">
        Stage {route.indexOf(loan.stage) + 1} of {route.length} ·{" "}
        <span className="font-medium text-foreground">{loan.stage_label}</span>
      </p>
    </div>
  )
}

/** "Branch manager → Relationship officer". */
function moveTitle(action: LoanStageAction) {
  return `${LOAN_STAGE_LABELS[action.from_stage]} → ${LOAN_STAGE_LABELS[action.to_stage]}`
}

/** Where the application is in the flow, then every move between stages, newest first, with its note. */
export function StageHistory({ loan }: { loan: LoanDetail }) {
  const moves = [...loan.stage_actions].reverse()
  return (
    <Section title="Stage history">
      <div className="space-y-6">
        <StageTrack loan={loan} />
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
      </div>
    </Section>
  )
}
