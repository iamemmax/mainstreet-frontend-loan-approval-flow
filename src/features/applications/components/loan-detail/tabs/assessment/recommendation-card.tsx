"use client"

import { Loader2, Save } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { ToneBadge } from "@/components/shared/status-badge"
import type { Tone } from "@/components/shared/tone"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useSaveLoanRecommendation } from "@/features/api/loans/save-loan-recommendation"
import type { LoanRecommendation, RecommendationDecision } from "@/features/api/types/loans/loan-recommendation.types"
import { formatDateTime } from "@/lib/format/date"
import { cn } from "@/lib/utils"
import { nameOf, titleCase } from "../../format"

/** The three decisions the API takes, how each reads, and what goes in the reason. */
const DECISIONS: { value: RecommendationDecision; label: string; hint: string; tone: Tone; placeholder: string }[] = [
  {
    value: "APPROVE",
    label: "Approve",
    hint: "Within policy, no conditions needed",
    tone: "success",
    placeholder: "Why it's within policy, e.g. affordable at 26% of what's left, clean bureau report.",
  },
  {
    value: "APPROVE_WITH_CONDITIONS",
    label: "Approve with conditions",
    hint: "e.g. extra guarantor or reduced amount",
    tone: "warning",
    placeholder: "List the conditions, e.g. add a second guarantor with a vehicle as collateral.",
  },
  {
    value: "DECLINE",
    label: "Decline",
    hint: "Outside policy or risk appetite",
    tone: "danger",
    placeholder: "Why it's outside policy or risk appetite.",
  },
]

const MAX_REASON = 5000

/** Who saved the recommendation and when, or that nobody has yet. */
function savedLine(recommendation: LoanRecommendation | null) {
  if (!recommendation) return "Not recommended yet"
  const who = recommendation.recommended_by ? titleCase(nameOf(recommendation.recommended_by)) : "the credit analyst"
  return `Last saved by ${who} on ${formatDateTime(recommendation.saved_at)}`
}

/** The saved recommendation and its reason, as the approvers read it. */
function SavedRecommendation({ recommendation }: { recommendation: LoanRecommendation }) {
  const decision = DECISIONS.find((option) => option.value === recommendation.decision)
  return (
    <CardContent className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <ToneBadge tone={decision?.tone ?? "neutral"}>{recommendation.decision_label}</ToneBadge>
        {decision && <span className="text-sm text-muted-foreground">{decision.hint}</span>}
      </div>
      <div>
        <div className="text-[13px] text-muted-foreground">
          {recommendation.decision === "APPROVE_WITH_CONDITIONS" ? "Conditions" : "Reason"}
        </div>
        <p className="mt-1 text-sm whitespace-pre-line">{recommendation.reason || "—"}</p>
      </div>
    </CardContent>
  )
}

/** The analyst's choice and reason, saved with the recommendation endpoint. */
function RecommendationForm({ loanId, saved }: { loanId: string; saved: LoanRecommendation | null }) {
  const [decision, setDecision] = useState<RecommendationDecision | null>(saved?.decision ?? null)
  const [reason, setReason] = useState(saved?.reason ?? "")
  const { mutate: save, isPending } = useSaveLoanRecommendation()
  const chosen = DECISIONS.find((option) => option.value === decision)
  const trimmed = reason.trim()
  const isDirty = decision !== (saved?.decision ?? null) || trimmed !== (saved?.reason ?? "")
  const isReady = decision !== null && trimmed.length > 0 && trimmed.length <= MAX_REASON

  const onSave = () => {
    if (!decision) return
    save(
      { id: loanId, input: { decision, reason: trimmed } },
      { onSuccess: () => toast.success("Recommendation saved") },
    )
  }

  return (
    <CardContent className="space-y-5">
      <div role="radiogroup" aria-label="Recommendation" className="grid gap-3 @2xl:grid-cols-3">
        {DECISIONS.map((option) => {
          const isOn = decision === option.value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isOn}
              onClick={() => setDecision(option.value)}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isOn ? "border-primary bg-primary/[0.04] ring-1 ring-primary" : "hover:bg-muted/40",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                  isOn ? "border-primary" : "border-input",
                )}
              >
                {isOn && <span className="size-2 rounded-full bg-primary" />}
              </span>
              <span>
                <span className="block text-sm font-semibold">{option.label}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{option.hint}</span>
              </span>
            </button>
          )
        })}
      </div>
      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="recommendation-reason" className="text-[13px]">
            {decision === "APPROVE_WITH_CONDITIONS" ? "Conditions" : "Reason"}
          </Label>
          <span
            className={cn("tabular text-xs text-muted-foreground", trimmed.length > MAX_REASON && "text-destructive")}
          >
            {trimmed.length.toLocaleString()} / {MAX_REASON.toLocaleString()}
          </span>
        </div>
        <Textarea
          id="recommendation-reason"
          rows={4}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder={chosen?.placeholder ?? "Pick a recommendation, then say why."}
        />
      </div>
      <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-5">
        {isDirty && saved && <span className="text-xs text-muted-foreground">Unsaved changes</span>}
        <Button disabled={!isDirty || !isReady || isPending} onClick={onSave}>
          {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
          {saved ? "Update recommendation" : "Save recommendation"}
        </Button>
      </div>
    </CardContent>
  )
}

/** The analyst's recommendation for the approvers: a form for the analyst, the saved result for everyone else. */
export function RecommendationCard({
  loanId,
  recommendation,
  canEdit,
}: {
  loanId: string
  recommendation: LoanRecommendation | null
  canEdit: boolean
}) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Analyst recommendation</CardTitle>
        <CardDescription>{savedLine(recommendation)}</CardDescription>
      </CardHeader>
      {canEdit ? (
        // Starts again from what's saved after each save.
        <RecommendationForm key={recommendation?.saved_at ?? "new"} loanId={loanId} saved={recommendation} />
      ) : recommendation ? (
        <SavedRecommendation recommendation={recommendation} />
      ) : (
        <CardContent>
          <p className="text-sm text-muted-foreground">
            The credit analyst records a recommendation for the approvers once the application reaches assessment.
          </p>
        </CardContent>
      )}
    </Card>
  )
}
