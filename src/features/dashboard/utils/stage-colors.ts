import type { LoanStage } from "@/features/api/types/loans/loans.types"

/**
 * Each stage's chart colour (brand plum, blue, orange, violet, aqua, yellow), so neighbouring stages on either route
 * never look alike. The retail and SME desks that do the same job share a hue: branch manager and team lead (the
 * identity check), head retail and head SME, MCC and BCC (the committee); their labels tell them apart. The credit
 * admin, the last stage, takes the orange, which no other stage uses.
 */
export const STAGE_COLOR: Record<LoanStage, string> = {
  RELATIONSHIP_OFFICER: "var(--color-chart-stage-1)",
  BRANCH_MANAGER: "var(--color-chart-stage-2)",
  TEAM_LEAD: "var(--color-chart-stage-2)",
  HEAD_RETAIL: "var(--color-chart-stage-6)",
  HEAD_SME: "var(--color-chart-stage-6)",
  CREDIT_ANALYST: "var(--color-chart-stage-4)",
  MCC: "var(--color-chart-stage-5)",
  BCC: "var(--color-chart-stage-5)",
  CREDIT_ADMIN: "var(--color-chart-stage-3)",
}

/** Text printed inside a stage's block: white, except near-black on the yellow of MCC. */
export const STAGE_INK: Record<LoanStage, string> = {
  RELATIONSHIP_OFFICER: "var(--chart-stage-1-ink)",
  BRANCH_MANAGER: "var(--chart-stage-2-ink)",
  TEAM_LEAD: "var(--chart-stage-2-ink)",
  HEAD_RETAIL: "var(--chart-stage-6-ink)",
  HEAD_SME: "var(--chart-stage-6-ink)",
  CREDIT_ANALYST: "var(--chart-stage-4-ink)",
  MCC: "var(--chart-stage-5-ink)",
  BCC: "var(--chart-stage-5-ink)",
  CREDIT_ADMIN: "var(--chart-stage-3-ink)",
}
