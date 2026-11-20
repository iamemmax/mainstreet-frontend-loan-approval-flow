"use client"

import { Loader2, Save } from "lucide-react"
import { ToneBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { LoanAssessment } from "@/features/api/types/loans/loan-review.types"
import { formatDateTime } from "@/lib/format/date"
import { cn } from "@/lib/utils"
import { RECOMMENDATIONS } from "../../../detail/constants"

export type Recommendation = (typeof RECOMMENDATIONS)[number]["value"]

/** Who saved the assessment and when, or that nobody has yet. */
function savedLine(assessment: LoanAssessment) {
  if (!assessment) return "Not assessed yet"
  return `Last saved by ${assessment.updated_by_name} on ${formatDateTime(assessment.updated_at)}`
}

/** The saved recommendation and notes, for everyone but the analyst. */
function SavedRecommendation({ assessment }: { assessment: NonNullable<LoanAssessment> }) {
  const saved = RECOMMENDATIONS.find((option) => option.value === assessment.recommendation)
  return (
    <CardContent className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {saved ? (
          <ToneBadge tone={saved.tone}>{saved.label}</ToneBadge>
        ) : (
          <ToneBadge tone="neutral">No recommendation</ToneBadge>
        )}
        {saved && <span className="text-sm text-muted-foreground">{saved.hint}</span>}
      </div>
      <div>
        <div className="text-[13px] text-muted-foreground">Notes for approvers</div>
        <p className="mt-1 text-sm whitespace-pre-line">{assessment.notes || "—"}</p>
      </div>
    </CardContent>
  )
}

interface RecommendationCardProps {
  assessment: LoanAssessment
  canEdit: boolean
  recommendation: Recommendation | ""
  onRecommendation: (value: Recommendation) => void
  notes: string
  onNotes: (value: string) => void
  /** Something differs from what was saved. */
  isDirty: boolean
  /** Every input needed to save is filled in. */
  isReady: boolean
  isSaving: boolean
  onSave: () => void
}

/** The analyst's recommendation and notes for the approvers: a form for the analyst, the saved result for others. */
export function RecommendationCard({
  assessment,
  canEdit,
  recommendation,
  onRecommendation,
  notes,
  onNotes,
  isDirty,
  isReady,
  isSaving,
  onSave,
}: RecommendationCardProps) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Analyst recommendation</CardTitle>
        <CardDescription>{savedLine(assessment)}</CardDescription>
      </CardHeader>
      {!canEdit && assessment && <SavedRecommendation assessment={assessment} />}
      {!canEdit && !assessment && (
        <CardContent>
          <p className="text-sm text-muted-foreground">
            The credit analyst records a recommendation and notes for the approvers once the application reaches
            assessment.
          </p>
        </CardContent>
      )}
      {canEdit && (
        <CardContent className="space-y-5">
          <div role="radiogroup" aria-label="Recommendation" className="grid gap-3 @2xl:grid-cols-3">
            {RECOMMENDATIONS.map((option) => {
              const isOn = recommendation === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isOn}
                  onClick={() => onRecommendation(option.value)}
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
              <Label htmlFor="analyst-notes" className="text-[13px]">
                Notes for approvers
              </Label>
              <span className="tabular text-xs text-muted-foreground">
                {notes.trim().length} characters · at least 10
              </span>
            </div>
            <Textarea
              id="analyst-notes"
              rows={4}
              value={notes}
              onChange={(event) => onNotes(event.target.value)}
              placeholder="Affordability, conditions, mitigants…"
            />
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-5">
            {isDirty && <span className="text-xs text-muted-foreground">Unsaved changes</span>}
            <Button disabled={!isDirty || !isReady || isSaving} onClick={onSave}>
              {isSaving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
              Save assessment
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
