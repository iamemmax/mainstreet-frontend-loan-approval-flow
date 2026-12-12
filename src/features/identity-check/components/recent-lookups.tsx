import { CircleX, ShieldCheck } from "lucide-react"
import { formatRelative } from "@/lib/format/date"
import { cn } from "@/lib/utils"
import { LOOKUPS } from "../utils/lookups"
import { identityName, type LookupOutcome } from "./identity-result"

/** Who a lookup found, or that it wasn't verified. */
function outcomeName(outcome: LookupOutcome): string {
  return "verification" in outcome ? identityName(outcome.verification.identity) : "Not verified"
}

/** This session's lookups, newest first; picking one shows its result again. Cleared when the page is left. */
export function RecentLookups({
  outcomes,
  selectedId,
  onSelect,
}: {
  outcomes: LookupOutcome[]
  selectedId: string | null
  onSelect: (outcome: LookupOutcome) => void
}) {
  return (
    <ul className="space-y-1">
      {outcomes.map((outcome) => {
        const isVerified = "verification" in outcome
        const Icon = isVerified ? ShieldCheck : CircleX
        const isSelected = outcome.id === selectedId
        return (
          <li key={outcome.id}>
            <button
              type="button"
              onClick={() => onSelect(outcome)}
              aria-current={isSelected ? "true" : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring",
                isSelected && "bg-muted",
              )}
            >
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full",
                  isVerified ? "bg-success/12 text-success" : "bg-destructive/10 text-destructive",
                )}
              >
                <Icon className="size-3.5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{outcomeName(outcome)}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {LOOKUPS[outcome.kind].label} · <span className="font-mono">{outcome.identifier}</span>
                </span>
              </span>
              <time dateTime={outcome.at} className="shrink-0 text-[11px] text-muted-foreground">
                {formatRelative(outcome.at)}
              </time>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
