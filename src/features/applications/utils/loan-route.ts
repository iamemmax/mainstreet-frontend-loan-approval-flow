import type { LoanProductCategory } from "@/features/api/types/loan-products/loan-products.types"
import type { LoanDetail, LoanStage } from "@/features/api/types/loans/loans.types"

/**
 * The stages an application goes through, by its product's category. Retail no longer shows the old branch supervisor
 * step: head retail (HEAD_RETAIL) is now called the branch supervisor and comes straight after the branch manager.
 */
export const LOAN_ROUTES: Record<LoanProductCategory, readonly LoanStage[]> = {
  RETAIL: ["RELATIONSHIP_OFFICER", "BRANCH_MANAGER", "HEAD_RETAIL", "CREDIT_ANALYST", "MCC"],
  SME: ["RELATIONSHIP_OFFICER", "TEAM_LEAD", "HEAD_SME", "CREDIT_ANALYST", "MCC"],
}

/**
 * The five steps both routes share. Only the people differ: the identity check is the branch manager's (retail) or
 * the team lead's (SME), and the review after it the branch supervisor's (retail) or the head SME's.
 */
export const ROUTE_STEPS = ["booking", "identity", "review", "analysis", "committee"] as const
export type RouteStep = (typeof ROUTE_STEPS)[number]

/** Which step each stage is. */
const STEP_OF_STAGE: Record<LoanStage, RouteStep> = {
  RELATIONSHIP_OFFICER: "booking",
  BRANCH_MANAGER: "identity",
  TEAM_LEAD: "identity",
  BRANCH_SUPERVISOR: "review",
  HEAD_RETAIL: "review",
  HEAD_SME: "review",
  CREDIT_ANALYST: "analysis",
  MCC: "committee",
}

/** The stages only one category's applications go through, which tell the category apart. */
const CATEGORY_OF_STAGE: Partial<Record<LoanStage, LoanProductCategory>> = {
  BRANCH_MANAGER: "RETAIL",
  BRANCH_SUPERVISOR: "RETAIL",
  HEAD_RETAIL: "RETAIL",
  TEAM_LEAD: "SME",
  HEAD_SME: "SME",
}

/** The step a stage is, e.g. "identity" for both the branch manager and the team lead. */
export function stepOf(stage: LoanStage): RouteStep {
  return STEP_OF_STAGE[stage]
}

/** True once the application has reached this step or gone past it. */
export function hasReachedStep(loan: { stage: LoanStage }, step: RouteStep): boolean {
  return ROUTE_STEPS.indexOf(stepOf(loan.stage)) >= ROUTE_STEPS.indexOf(step)
}

/** True when the stage is the identity check: the branch manager's or the team lead's. */
export function isIdentityCheckStage(stage: LoanStage): boolean {
  return stepOf(stage) === "identity"
}

/**
 * The application's category, worked out from where it is and where it has been; null while that doesn't tell (an
 * application still with its relationship officer, or one that has only been with them, the analyst and MCC).
 */
export function categoryFromStages(loan: Pick<LoanDetail, "stage" | "stage_actions">): LoanProductCategory | null {
  const seen: LoanStage[] = [loan.stage]
  for (const action of loan.stage_actions) seen.push(action.from_stage, action.to_stage)
  for (const stage of seen) {
    const category = CATEGORY_OF_STAGE[stage]
    if (category) return category
  }
  return null
}

/** The stage after this one on the category's route; null at MCC or when the category isn't known. */
export function nextStage(stage: LoanStage, category: LoanProductCategory | null): LoanStage | null {
  if (!category) return null
  const route = LOAN_ROUTES[category]
  return route[route.indexOf(stage) + 1] ?? null
}

/** Every stage before this one on the category's route, nearest first; empty when the category isn't known. */
export function earlierStages(stage: LoanStage, category: LoanProductCategory | null): LoanStage[] {
  if (!category) return []
  const route = LOAN_ROUTES[category]
  return route.slice(0, Math.max(route.indexOf(stage), 0)).reverse()
}

/** Where on its route a stage is, from 0; -1 for a stage that isn't on it. */
export function positionOf(stage: LoanStage, category: LoanProductCategory): number {
  return LOAN_ROUTES[category].indexOf(stage)
}

/** The stage before this one on the category's route; null at the relationship officer or when it isn't known. */
export function previousStage(stage: LoanStage, category: LoanProductCategory | null): LoanStage | null {
  if (!category) return null
  const route = LOAN_ROUTES[category]
  const index = route.indexOf(stage)
  return index > 0 ? route[index - 1] : null
}
