"use client"

import { CircleDashed, ShieldCheck, TriangleAlert } from "lucide-react"
import type { ReactNode } from "react"
import { type Tone, TONE_TILE } from "@/components/shared/tone"
import { Card } from "@/components/ui/card"
import { formatDateTime } from "@/lib/format/date"
import { pluralize } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import type { VerificationResult } from "../../../../types"
import { CHECK_STATUS, Count } from "../../../detail/ui"

export interface CheckTally {
  passed: number
  review: number
  failed: number
  notRun: number
  total: number
}

/** How many of the required checks passed, need review, failed, or haven't run. */
export function tallyChecks(required: VerificationResult["kind"][], results: Map<string, VerificationResult>) {
  const tally: CheckTally = { passed: 0, review: 0, failed: 0, notRun: 0, total: required.length }
  for (const kind of required) {
    const result = results.get(kind)
    if (result) tally[result.status] += 1
    else tally.notRun += 1
  }
  return tally
}

/**
 * The headline, worst first: failed, then needs review, then still to run, then all clear. `otherFailures` counts the
 * next of kin's and guarantors' failed checks, which hold the application back too.
 */
function headline(
  tally: CheckTally,
  hasStarted: boolean,
  otherFailures: number,
): { tone: Tone; title: string; detail: string } {
  const failed = tally.failed + otherFailures
  if (failed > 0) {
    return {
      tone: "danger",
      title: `${pluralize(failed, "check")} failed`,
      detail: "Return the application to the relationship officer to fix it.",
    }
  }
  if (tally.review > 0) {
    return {
      tone: "warning",
      title: tally.review === 1 ? "1 check needs review" : `${tally.review} checks need review`,
      detail: "Read the findings before you decide.",
    }
  }
  if (tally.notRun > 0) {
    return {
      tone: "neutral",
      title: `${tally.notRun} of ${tally.total} checks still to run`,
      detail: hasStarted ? "Run them to complete verification." : "Verification hasn't started yet.",
    }
  }
  return { tone: "success", title: "All required checks passed", detail: "Identity, bureaus and screening are clear." }
}

/** The summary icon for each tone. */
function headlineIcon(tone: Tone) {
  if (tone === "success") return ShieldCheck
  if (tone === "neutral") return CircleDashed
  return TriangleAlert
}

const BAR_PARTS = ["passed", "review", "failed"] as const

/** Where verification stands: a headline, a bar split by outcome, and the counts under it. */
export function CheckSummary({
  tally,
  hasStarted,
  lastRun,
  action,
  otherFailures = 0,
}: {
  tally: CheckTally
  /** False while the application is still with the relationship officer. */
  hasStarted: boolean
  /** ISO date-time of the latest result, if any. */
  lastRun: string | undefined
  /** The button to run the checks, for whoever may. */
  action?: ReactNode
  /** The next of kin's and guarantors' failed checks. */
  otherFailures?: number
}) {
  const { tone, title, detail } = headline(tally, hasStarted, otherFailures)
  const Icon = headlineIcon(tone)
  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", TONE_TILE[tone])}>
            <Icon className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="text-[17px] font-semibold tracking-tight">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {detail}
              {lastRun && ` Last result ${formatDateTime(lastRun)}.`}
            </p>
          </div>
        </div>
        {action}
      </div>
      <div className="border-t px-6 py-4">
        <div
          className="flex h-2 overflow-hidden rounded-full bg-muted"
          role="img"
          aria-label={`${tally.passed} passed, ${tally.review} need review, ${tally.failed} failed, ${tally.notRun} not run`}
        >
          {BAR_PARTS.filter((part) => tally[part] > 0).map((part) => (
            <div
              key={part}
              className={cn("h-full border-r-2 border-card last:border-r-0", CHECK_STATUS[part].bar)}
              style={{ width: `${(tally[part] / tally.total) * 100}%` }}
            />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-muted-foreground">
          <Count n={tally.passed} label="passed" />
          <Count n={tally.review} label="need review" />
          <Count n={tally.failed} label="failed" />
          <Count n={tally.notRun} label="not run" />
        </div>
      </div>
    </Card>
  )
}
