import type { LoanStage } from "@/features/api/types/loans/loans.types"
import { STAGE_COLOR } from "@/features/dashboard/utils/stage-colors"
import { cn } from "@/lib/utils"

/** A stage's colour key in a list row. Faded when the stage has nothing to show yet. */
export function StageSwatch({ stage, isEmpty = false }: { stage: LoanStage; isEmpty?: boolean }) {
  return (
    <span
      className={cn("size-3 shrink-0 rounded-[3px]", isEmpty && "opacity-35")}
      style={{ background: STAGE_COLOR[stage] }}
      aria-hidden
    />
  )
}
