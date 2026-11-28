import type { LoanStage } from "@/features/api/types/loans/loans.types"

/**
 * Each stage's chart colour: one plum hue, lighter early in the flow and deeper towards offer, so the order shows in
 * the colour. Disbursement shares the last step; it only appears once something reaches it.
 */
export const STAGE_COLOR: Record<LoanStage, string> = {
  APPLICATION: "var(--color-chart-stage-1)",
  VERIFICATION: "var(--color-chart-stage-2)",
  ASSESSMENT: "var(--color-chart-stage-3)",
  APPROVAL: "var(--color-chart-stage-4)",
  OFFER: "var(--color-chart-stage-5)",
  DISBURSEMENT: "var(--color-chart-stage-5)",
}

/** Disbursement sits after the hand-over and has no actions yet, so charts leave it out until something is there. */
export function isChartedStage(row: { stage: LoanStage; count: number }) {
  return row.stage !== "DISBURSEMENT" || row.count > 0
}

/** Text printed inside a stage's block: dark on the light steps, white on the deep ones, flipped in dark mode. */
export const STAGE_INK: Record<LoanStage, string> = {
  APPLICATION: "var(--chart-stage-1-ink)",
  VERIFICATION: "var(--chart-stage-2-ink)",
  ASSESSMENT: "var(--chart-stage-3-ink)",
  APPROVAL: "var(--chart-stage-4-ink)",
  OFFER: "var(--chart-stage-5-ink)",
  DISBURSEMENT: "var(--chart-stage-5-ink)",
}
