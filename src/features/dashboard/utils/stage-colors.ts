import type { LoanStage } from "@/features/api/types/loans/loans.types"

/**
 * Each stage's chart colour: its own hue, in flow order (brand plum, blue, orange, aqua, yellow, violet), so
 * neighbouring stages never look alike.
 */
export const STAGE_COLOR: Record<LoanStage, string> = {
  APPLICATION: "var(--color-chart-stage-1)",
  VERIFICATION: "var(--color-chart-stage-2)",
  ASSESSMENT: "var(--color-chart-stage-3)",
  OFFER: "var(--color-chart-stage-4)",
  APPROVAL: "var(--color-chart-stage-5)",
  DISBURSEMENT: "var(--color-chart-stage-6)",
}

/** Disbursement has no actions for finance yet, so charts leave it out until something is there. */
export function isChartedStage(row: { stage: LoanStage; count: number }) {
  return row.stage !== "DISBURSEMENT" || row.count > 0
}

/** Text printed inside a stage's block: white, except near-black on the yellow of approval. */
export const STAGE_INK: Record<LoanStage, string> = {
  APPLICATION: "var(--chart-stage-1-ink)",
  VERIFICATION: "var(--chart-stage-2-ink)",
  ASSESSMENT: "var(--chart-stage-3-ink)",
  OFFER: "var(--chart-stage-4-ink)",
  APPROVAL: "var(--chart-stage-5-ink)",
  DISBURSEMENT: "var(--chart-stage-6-ink)",
}
