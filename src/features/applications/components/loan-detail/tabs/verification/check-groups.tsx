"use client"

import { useAutoAnimate } from "@formkit/auto-animate/react"
import { Banknote, CircleDashed, Fingerprint, Landmark, ScanSearch } from "lucide-react"
import { useState, type ReactNode } from "react"
import { ToneBadge } from "@/components/shared/status-badge"
import { type Tone, TONE_TILE } from "@/components/shared/tone"
import { formatDateTime } from "@/lib/format/date"
import { cn } from "@/lib/utils"
import type { VerificationResult } from "../../../../types"
import { CHECK_GROUPS, CHECK_LABELS } from "../../../detail/constants"
import { CHECK_STATUS } from "../../../detail/ui"
import type { CheckKind } from "./loan-checks"

const GROUP_ICON: Record<string, typeof Fingerprint> = {
  Identity: Fingerprint,
  "Income & statements": Banknote,
  "Credit bureaus": Landmark,
  Screening: ScanSearch,
}

/** A card's border: red for failed, amber for needs review. */
const CARD_BORDER: Record<VerificationResult["status"] | "not_run", string> = {
  failed: "border-destructive/30",
  review: "border-warning/40",
  passed: "border-border/80",
  not_run: "border-border/80",
}

interface GroupView {
  title: string
  kinds: CheckKind[]
  passed: number
  tone: Tone
  summary: string
}

/** The worst result in a group decides its colour: failed, then needs review, then not run. */
function groupView(title: string, kinds: CheckKind[], results: Map<CheckKind, VerificationResult>): GroupView {
  let failed = 0
  let review = 0
  let passed = 0
  for (const kind of kinds) {
    const status = results.get(kind)?.status
    if (status === "failed") failed += 1
    if (status === "review") review += 1
    if (status === "passed") passed += 1
  }
  if (failed > 0) return { title, kinds, passed, tone: "danger", summary: `${failed} failed` }
  if (review > 0) {
    return { title, kinds, passed, tone: "warning", summary: review === 1 ? "1 needs review" : `${review} need review` }
  }
  if (passed === kinds.length) return { title, kinds, passed, tone: "success", summary: "All passed" }
  return { title, kinds, passed, tone: "neutral", summary: `${kinds.length - passed} not run` }
}

/** The group to open on: the first with something wrong, else the first still to run. */
function firstToOpen(groups: GroupView[]) {
  const attention = groups.find((group) => group.tone === "danger" || group.tone === "warning")
  return (attention ?? groups.find((group) => group.tone === "neutral") ?? groups[0]).title
}

/** The badge for a check without a result: "Optional" for one that isn't required, else "Not run". */
function pendingLabel(isOptional: boolean) {
  return isOptional ? "Optional" : "Not run"
}

/** One check: its name, its result or "Not run", and who ran it. */
function CheckCard({
  kind,
  result,
  note,
  isOptional,
  action,
}: {
  kind: CheckKind
  result: VerificationResult | undefined
  note: string
  isOptional: boolean
  /** A button to run just this check, for whoever may. */
  action?: ReactNode
}) {
  const status = result ? CHECK_STATUS[result.status] : null
  const StatusIcon = status ? status.icon : CircleDashed
  return (
    <article
      className={cn(
        "rounded-2xl border bg-card p-5 shadow-[0_1px_2px_0_rgb(16_24_40/0.04)]",
        CARD_BORDER[result?.status ?? "not_run"],
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg",
            TONE_TILE[status ? status.tone : "neutral"],
          )}
        >
          <StatusIcon className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{CHECK_LABELS[kind].name}</h3>
            <div className="flex items-center gap-2">
              {action}
              <ToneBadge tone={status ? status.tone : "neutral"}>
                {status ? status.label : pendingLabel(isOptional)}
              </ToneBadge>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{CHECK_LABELS[kind].what}</p>
        </div>
      </div>
      <p className={cn("mt-4 text-sm", result ? "text-foreground" : "text-muted-foreground")}>
        {result ? result.detail : note}
      </p>
      {result && (
        <p className="mt-3 border-t pt-3 text-xs text-muted-foreground">
          {result.provider} · {formatDateTime(result.at)}
        </p>
      )}
    </article>
  )
}

/** Four group tiles; picking one shows just that group's checks, so it reads in small pieces. */
export function CheckGroups({
  required,
  optional = [],
  results,
  noteFor,
  actionFor,
}: {
  required: CheckKind[]
  /** Checks shown in their group but not counted: they never make a group fail or fall short. */
  optional?: readonly CheckKind[]
  results: Map<CheckKind, VerificationResult>
  /** What a check that hasn't run says instead. */
  noteFor: (kind: CheckKind) => string
  /** The button to run one check on its own, or nothing when it can't be run. */
  actionFor?: (kind: CheckKind) => ReactNode
}) {
  const groups = CHECK_GROUPS.map((group) =>
    groupView(
      group.title,
      group.kinds.filter((kind) => required.includes(kind)),
      results,
    ),
  )
  /** Every check a group shows, optional ones included, in the group's own order. */
  const shownIn = (title: string) =>
    (CHECK_GROUPS.find((group) => group.title === title)?.kinds ?? []).filter(
      (kind) => required.includes(kind) || optional.includes(kind),
    )
  const [selected, setSelected] = useState(() => firstToOpen(groups))
  // Picking another group swaps the cards smoothly.
  const [panelRef] = useAutoAnimate<HTMLDivElement>({ duration: 200 })
  const group = groups.find((candidate) => candidate.title === selected) ?? groups[0]

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Check groups" className="grid gap-3 @lg:grid-cols-2 @3xl:grid-cols-4">
        {groups.map((tile) => {
          const Icon = GROUP_ICON[tile.title] ?? Fingerprint
          const isOn = tile.title === group.title
          return (
            <button
              key={tile.title}
              type="button"
              role="tab"
              aria-selected={isOn}
              onClick={() => setSelected(tile.title)}
              className={cn(
                "flex items-center gap-3 rounded-2xl border bg-card p-4 text-left shadow-[0_1px_2px_0_rgb(16_24_40/0.04)] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isOn ? "border-primary ring-1 ring-primary" : "border-border/80 hover:border-foreground/20",
              )}
            >
              <span
                className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", TONE_TILE[tile.tone])}
              >
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{tile.title}</span>
                <span className="block text-xs text-muted-foreground">
                  <span className="tabular font-medium text-foreground">
                    {tile.passed}/{tile.kinds.length}
                  </span>{" "}
                  ·{" "}
                  <span
                    className={cn(
                      tile.tone === "danger" && "text-destructive",
                      tile.tone === "warning" && "text-warning",
                    )}
                  >
                    {tile.summary}
                  </span>
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <div ref={panelRef} role="tabpanel" aria-label={group.title} className="grid gap-3 @3xl:grid-cols-2">
        {shownIn(group.title).map((kind) => (
          <CheckCard
            key={kind}
            kind={kind}
            result={results.get(kind)}
            note={noteFor(kind)}
            isOptional={optional.includes(kind)}
            action={actionFor?.(kind)}
          />
        ))}
      </div>
    </div>
  )
}
