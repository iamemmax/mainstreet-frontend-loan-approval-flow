import { CircleCheck, CircleDashed, CircleHelp, CircleX, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { ToneBadge } from "@/components/shared/status-badge"
import { TONE_TEXT, type Tone } from "@/components/shared/tone"
import { pluralize } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import type { VerificationResult } from "../../../../types"

/** Where one check stands. */
export type CheckState = "passed" | "review" | "failed" | "not_run"

/** How each state looks: its icon, colour and word. */
const CHECK_STATE: Record<CheckState, { icon: LucideIcon; tone: Tone; word: string }> = {
  passed: { icon: CircleCheck, tone: "success", word: "Passed" },
  review: { icon: CircleHelp, tone: "warning", word: "Needs review" },
  failed: { icon: CircleX, tone: "danger", word: "Failed" },
  not_run: { icon: CircleDashed, tone: "neutral", word: "Not run yet" },
}

/** A check's state from its latest result. */
export function stateOf(result: VerificationResult | null | undefined): CheckState {
  return result ? result.status : "not_run"
}

/**
 * One check on its own row, the same for the applicant and everyone else: icon, name and result, then a line saying
 * why (the reason it failed, what it found, or why it hasn't run), and a button to run it on its own.
 */
export function CheckRow({
  label,
  state,
  detail,
  meta,
  isOptional = false,
  action,
}: {
  label: string
  state: CheckState
  /** The line under the name: what the check found, or why it hasn't run. */
  detail?: string
  /** Who ran it and when, quieter still. */
  meta?: string
  /** Shown but not required; says "Optional" while it hasn't run. */
  isOptional?: boolean
  action?: ReactNode
}) {
  const { icon: Icon, tone, word } = CHECK_STATE[state]
  const isQuiet = state === "passed" || (state === "not_run" && isOptional)
  return (
    <li className="flex items-start gap-3 px-3.5 py-2.5">
      <Icon className={cn("mt-0.5 size-4 shrink-0", TONE_TEXT[tone])} aria-hidden />
      <div className="min-w-0 flex-1">
        <div className="text-sm">
          <span className="font-medium">{label}</span>
          <span className={cn("ml-2", isQuiet ? "text-muted-foreground" : TONE_TEXT[tone])}>
            {state === "not_run" && isOptional ? "Optional" : word}
          </span>
        </div>
        {detail && <p className="mt-0.5 text-xs text-muted-foreground">{detail}</p>}
        {meta && <p className="mt-0.5 text-[11px] text-muted-foreground/80">{meta}</p>}
      </div>
      {action}
    </li>
  )
}

/** Where someone stands overall, from their checks' states: failed first, then review, then still to run. */
export function OverallBadge({ states }: { states: CheckState[] }) {
  const failed = states.filter((state) => state === "failed").length
  const review = states.filter((state) => state === "review").length
  const notRun = states.filter((state) => state === "not_run").length
  if (failed > 0) return <ToneBadge tone="danger">{pluralize(failed, "check")} failed</ToneBadge>
  if (review > 0)
    return <ToneBadge tone="warning">{review === 1 ? "1 needs review" : `${review} need review`}</ToneBadge>
  if (notRun > 0) return <ToneBadge tone="neutral">{pluralize(notRun, "check")} to run</ToneBadge>
  return (
    <ToneBadge tone="success" icon={<CircleCheck aria-hidden />}>
      All passed
    </ToneBadge>
  )
}
