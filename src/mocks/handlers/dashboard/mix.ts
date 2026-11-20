import { APPROVED_STATUSES, OPEN_STATUSES, RETURNED_STATUSES } from "@/features/applications/schemas/status"
import type { Application } from "@/features/applications/types"
import type { DashboardMix } from "@/features/dashboard/schemas/dashboard"
import type { Decision } from "@/features/workflow/types"
import type { DashboardFocus } from "@/lib/rbac/profiles"
import { DAY } from "../timeline"
import type { DashboardContext } from "./context"

type Part = DashboardMix["parts"][number]

/** One small part-to-whole chart per dashboard: the split that matters most to that team. */
export function buildMix(ctx: DashboardContext, focus: DashboardFocus): DashboardMix {
  switch (focus) {
    case "origination":
      return {
        title: "Your applications by outcome",
        description: "Every application you've submitted",
        parts: officerOutcomes(ctx.mine),
      }
    case "assessment":
      return {
        title: "Risk of files assessed",
        description: "Assessments saved in the last 90 days",
        parts: riskMix(ctx, 90),
      }
    case "approval":
      return {
        title: "Your decisions",
        description: "Decisions you made in the last 90 days",
        parts: decisionMix(ctx, 90, ctx.session.user.id),
      }
    case "finance":
      return {
        title: "Accepted loans by segment",
        description: "Waiting for or handed to finance",
        parts: segmentMix(ctx),
      }
    case "oversight":
      return {
        title: "Decisions across the bank",
        description: "Every approval decision in the last 90 days",
        parts: decisionMix(ctx, 90, null),
      }
  }
}

function officerOutcomes(apps: Application[]): Part[] {
  const count = (statuses: readonly Application["status"][]) => apps.filter((a) => statuses.includes(a.status)).length
  const inProgress = OPEN_STATUSES.filter((status) => !RETURNED_STATUSES.includes(status))
  return [
    { key: "approved", label: "Approved", count: count(APPROVED_STATUSES), tone: "success" },
    { key: "open", label: "In progress", count: count(inProgress), tone: "neutral" },
    { key: "returned", label: "Returned to you", count: count(RETURNED_STATUSES), tone: "warning" },
    { key: "rejected", label: "Declined", count: count(["rejected"]), tone: "danger" },
  ]
}

function riskMix(ctx: DashboardContext, days: number): Part[] {
  const since = ctx.now.getTime() - days * DAY
  const assessed = ctx.apps.filter((app) => app.assessment && Date.parse(app.assessment.updatedAt) >= since)
  const count = (rating: Application["riskRating"]) => assessed.filter((app) => app.riskRating === rating).length
  return [
    { key: "low", label: "Low risk", count: count("low"), tone: "success" },
    { key: "medium", label: "Medium risk", count: count("medium"), tone: "warning" },
    { key: "high", label: "High risk", count: count("high"), tone: "danger" },
  ]
}

/** Approval decisions in the period by outcome; only this person's when `actorId` is given. */
function decisionMix(ctx: DashboardContext, days: number, actorId: string | null): Part[] {
  const since = ctx.now.getTime() - days * DAY
  const tally: Record<Decision["action"], number> = { approve: 0, reject: 0, return: 0, request_info: 0, escalate: 0 }
  for (const app of ctx.apps) {
    for (const decision of app.workflow?.decisions ?? []) {
      if (decision.automated || Date.parse(decision.at) < since) continue
      if (actorId && decision.actorId !== actorId) continue
      tally[decision.action]++
    }
  }
  return [
    { key: "approve", label: "Approved", count: tally.approve, tone: "success" },
    { key: "return", label: "Returned or asked for more", count: tally.return + tally.request_info, tone: "warning" },
    { key: "reject", label: "Declined", count: tally.reject, tone: "danger" },
    { key: "escalate", label: "Escalated", count: tally.escalate, tone: "neutral" },
  ]
}

function segmentMix(ctx: DashboardContext): Part[] {
  const accepted = ctx.apps.filter((app) => app.status === "offer_accepted" || app.status === "ready_for_disbursement")
  return [
    { key: "retail", label: "Retail", count: accepted.filter((a) => a.segment === "retail").length, tone: "chart1" },
    { key: "sme", label: "SME", count: accepted.filter((a) => a.segment === "sme").length, tone: "chart3" },
  ]
}
