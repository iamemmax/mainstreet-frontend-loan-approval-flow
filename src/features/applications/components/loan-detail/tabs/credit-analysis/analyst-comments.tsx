"use client"

import { ToneBadge } from "@/components/shared/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useLoanRecommendation } from "@/features/api/loans/loan-recommendation"
import { formatDateTime } from "@/lib/format/date"
import { nameOf, titleCase } from "../../format"

/**
 * The credit analyst's comments on the CAM: their name, their recommendation and why, from the recommendation saved
 * on the Summary view. Read-only here, so there's one place to write it.
 */
export function AnalystComments({ loanId }: { loanId: string }) {
  const { data: recommendation, isPending } = useLoanRecommendation(loanId)
  if (isPending) return <Skeleton className="h-20 w-full rounded-xl" />
  if (!recommendation) {
    return (
      <p className="text-sm text-muted-foreground">
        No comments yet. The credit analyst writes them with their recommendation, on the Summary view.
      </p>
    )
  }
  const analyst = recommendation.recommended_by ? titleCase(nameOf(recommendation.recommended_by)) : "Credit analyst"
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="font-semibold">{analyst}</span>
        <ToneBadge tone={recommendation.decision === "DECLINE" ? "danger" : "success"} className="h-6">
          {recommendation.decision_label}
        </ToneBadge>
        <time dateTime={recommendation.saved_at} className="ml-auto text-xs text-muted-foreground">
          {formatDateTime(recommendation.saved_at)}
        </time>
      </div>
      <p className="rounded-xl bg-muted/50 px-4 py-3 text-sm break-words whitespace-pre-line">
        {recommendation.reason || "No reason given."}
      </p>
    </div>
  )
}
