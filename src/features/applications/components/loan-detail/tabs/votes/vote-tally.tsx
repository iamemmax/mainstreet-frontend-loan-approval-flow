import { CircleCheck, CircleDashed, CircleX, type LucideIcon } from "lucide-react"
import { TONE_DOT, TONE_TEXT, type Tone } from "@/components/shared/tone"
import type { VoteTally as Tally } from "@/features/api/types/loans/loan-votes.types"
import { cn } from "@/lib/utils"

interface TallyPart {
  key: string
  label: string
  count: number
  tone: Tone
  icon: LucideIcon
}

/** The tally's three parts, in the order the bar draws them. */
function tallyParts(tally: Tally): TallyPart[] {
  return [
    { key: "approve", label: "Approve", count: tally.approve, tone: "success", icon: CircleCheck },
    { key: "decline", label: "Decline", count: tally.decline, tone: "danger", icon: CircleX },
    {
      key: "left",
      label: "Not voted",
      count: Math.max(tally.voters - tally.total, 0),
      tone: "neutral",
      icon: CircleDashed,
    },
  ]
}

/**
 * Where the vote stands: how many of the final approvers have voted, and a bar with one slot per approver, split into
 * approve, decline and not voted yet. Each part is named with its icon and count, so colour is never the only cue.
 */
export function VoteTally({ tally }: { tally: Tally }) {
  const parts = tallyParts(tally)
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums">{tally.total}</span> of{" "}
        {tally.voters} {tally.voters === 1 ? "final approver has" : "final approvers have"} voted
      </p>
      {/* One slot per approver; the 2px gaps keep neighbouring slots apart. */}
      <div aria-hidden className="flex h-2.5 gap-0.5">
        {parts.flatMap((part) =>
          Array.from({ length: part.count }, (_, index) => (
            <span
              key={`${part.key}-${index}`}
              className={cn("flex-1 rounded-full", part.key === "left" ? "bg-muted" : TONE_DOT[part.tone])}
            />
          )),
        )}
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {parts.map((part) => (
          <li key={part.key} className="inline-flex items-center gap-1.5">
            <part.icon className={cn("size-4", TONE_TEXT[part.tone])} aria-hidden />
            <span className="text-muted-foreground">{part.label}</span>
            <span className="font-semibold tabular-nums">{part.count}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
