"use client"

import { Check, X } from "lucide-react"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail, LoanStage } from "@/features/api/types/loans/loans.types"
import { cn } from "@/lib/utils"
import { useLoanRoute } from "../../hooks/use-loan-route"
import { LOAN_ROUTES } from "../../utils/loan-route"

type StageState = "done" | "current" | "cancelled" | "upcoming"

/**
 * Done before the current stage, current at it, upcoming after, by place on the application's route. A cancelled
 * application stops where it was; a disbursed one has done every stage.
 */
function stageState(stage: LoanStage, loan: LoanDetail, route: readonly LoanStage[]): StageState {
  if (loan.status === "DISBURSED") return "done"
  const index = route.indexOf(stage)
  const current = route.indexOf(loan.stage)
  if (index < current) return "done"
  if (index > current) return "upcoming"
  return loan.status === "CANCELLED" ? "cancelled" : "current"
}

/** True once the application has been to BCC, or is there: only MCC level 3 sends it on, so most skip it. */
function hasBeenToBcc(loan: LoanDetail): boolean {
  if (loan.stage === "BCC" || loan.final_approval_stage === "BCC") return true
  return loan.stage_actions.some((action) => action.to_stage === "BCC")
}

/** The route as this application travels it: without BCC unless it went there. */
function trackStages(loan: LoanDetail, route: readonly LoanStage[]): readonly LoanStage[] {
  return hasBeenToBcc(loan) ? route : route.filter((stage) => stage !== "BCC")
}

/** The circle for each state: filled once passed, ringed where it is now, hollow ahead. */
const DOT: Record<StageState, string> = {
  done: "border-primary bg-primary text-primary-foreground",
  current: "border-primary bg-card ring-4 ring-primary/15",
  cancelled: "border-destructive bg-destructive text-white",
  upcoming: "border-border bg-card",
}

/** The label's colour for each state. */
const LABEL: Record<StageState, string> = {
  done: "text-foreground",
  current: "font-semibold text-primary",
  cancelled: "font-semibold text-destructive",
  upcoming: "text-muted-foreground",
}

/** What sits inside the circle: a tick once passed, a dot where it is now, a cross if it stopped there. */
function StageDot({ state }: { state: StageState }) {
  return (
    <span aria-hidden className={cn("grid size-5 shrink-0 place-items-center rounded-full border-[1.5px]", DOT[state])}>
      {state === "done" && <Check className="size-3" strokeWidth={3} />}
      {state === "current" && <span className="size-1.5 rounded-full bg-primary" />}
      {state === "cancelled" && <X className="size-3" strokeWidth={3} />}
    </span>
  )
}

/**
 * The application's stages as a slim stepper: a circle per stage joined by a line that fills in as it moves on. On
 * phones, one line names the current stage instead.
 */
export function StageTrack({ loan }: { loan: LoanDetail }) {
  const { category } = useLoanRoute(loan)
  // Until the category is known, the SME route stands in: it holds the stages both share.
  const route = trackStages(loan, category ? LOAN_ROUTES[category] : LOAN_ROUTES.SME)
  return (
    <div>
      <ol
        aria-label="Stages"
        className="hidden sm:grid"
        style={{ gridTemplateColumns: `repeat(${route.length}, minmax(0, 1fr))` }}
      >
        {route.map((stage, index) => {
          const state = stageState(stage, loan, route)
          const isLast = index === route.length - 1
          return (
            <li key={stage} aria-current={state === "current" ? "step" : undefined} className="min-w-0">
              <div className="flex items-center">
                <StageDot state={state} />
                {!isLast && (
                  <span
                    aria-hidden
                    className={cn("mx-2 h-0.5 flex-1 rounded-full", state === "done" ? "bg-primary" : "bg-border")}
                  />
                )}
              </div>
              <span title={LOAN_STAGE_LABELS[stage]} className={cn("mt-2 block truncate pr-2 text-xs", LABEL[state])}>
                {LOAN_STAGE_LABELS[stage]}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="text-xs text-muted-foreground sm:hidden">
        Stage {route.indexOf(loan.stage) + 1} of {route.length} ·{" "}
        <span className="font-medium text-foreground">{LOAN_STAGE_LABELS[loan.stage]}</span>
      </p>
    </div>
  )
}
