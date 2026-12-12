import { CircleCheck, CircleDashed, CircleX, Info, type LucideIcon } from "lucide-react"
import type { AppraisalAssessment, AppraisalStatus } from "@/features/api/types/loans/appraisal-analysis.types"
import { cn } from "@/lib/utils"

/** How each status looks: its icon, text colour and card border. */
const STATUS_LOOK: Record<AppraisalStatus, { icon: LucideIcon; tone: string; ring: string }> = {
  WITHIN_LIMIT: { icon: CircleCheck, tone: "text-success", ring: "border-success/30" },
  OUTSIDE_LIMIT: { icon: CircleX, tone: "text-destructive", ring: "border-destructive/40" },
  NEEDS_FIGURES: { icon: CircleDashed, tone: "text-muted-foreground", ring: "border-border/80" },
  NOT_CALCULATED: { icon: CircleDashed, tone: "text-warning", ring: "border-warning/40" },
}

/** The overall result's banner colour. */
const BANNER_TONE: Record<AppraisalStatus, string> = {
  WITHIN_LIMIT: "border-success/30 bg-success/[0.06]",
  OUTSIDE_LIMIT: "border-destructive/30 bg-destructive/[0.05]",
  NEEDS_FIGURES: "border-border/80 bg-muted/40",
  NOT_CALCULATED: "border-warning/30 bg-warning/[0.06]",
}

/**
 * The four credit parameters the bank decides on, each against its threshold, as the API worked them out; then the
 * overall result, and the figures still missing.
 */
export function KeyRatios({ assessment }: { assessment: AppraisalAssessment }) {
  const overall = STATUS_LOOK[assessment.status]
  const OverallIcon = overall.icon
  return (
    <div className="space-y-3">
      <div className={cn("flex items-start gap-3 rounded-2xl border px-4 py-3", BANNER_TONE[assessment.status])}>
        <OverallIcon className={cn("mt-0.5 size-5 shrink-0", overall.tone)} aria-hidden />
        <div className="min-w-0 space-y-1">
          <div className="text-sm font-semibold">{assessment.status_label}</div>
          <p className="text-sm text-muted-foreground">{assessment.summary}</p>
          {assessment.missing_figures.length > 0 && (
            <p className="text-xs text-muted-foreground">
              Still needed: {assessment.missing_figures.map((figure) => figure.label).join(", ")}
            </p>
          )}
        </div>
      </div>
      <ul className="grid gap-3 @lg:grid-cols-2 @4xl:grid-cols-4">
        {assessment.parameters.map((parameter) => {
          const { icon: Icon, tone, ring } = STATUS_LOOK[parameter.status]
          return (
            <li key={parameter.parameter} className={cn("rounded-2xl border bg-card px-4 py-3.5", ring)}>
              <div className="text-xs text-muted-foreground">{parameter.label}</div>
              <div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">{parameter.display ?? "—"}</div>
              <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                <span className={cn("inline-flex items-center gap-1 font-medium", tone)} title={parameter.reason}>
                  <Icon className="size-3.5" aria-hidden /> {parameter.status_label}
                </span>
                <span className="text-muted-foreground">{parameter.threshold_display}</span>
              </div>
            </li>
          )
        })}
      </ul>
      {assessment.note && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Info className="size-3.5 shrink-0" aria-hidden /> {assessment.note}
        </p>
      )}
    </div>
  )
}
