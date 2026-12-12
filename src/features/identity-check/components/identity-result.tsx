"use client"

import { CircleX, ShieldAlert, ShieldCheck, ShieldQuestion, type LucideIcon } from "lucide-react"
import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { ToneBadge } from "@/components/shared/status-badge"
import type { Tone } from "@/components/shared/tone"
import type { Identity, IdentityVerification } from "@/features/api/types/identities/identities.types"
import { formatDateTime } from "@/lib/format/date"
import { cn } from "@/lib/utils"
import { LOOKUPS } from "../utils/lookups"
import { IdentityDetails } from "./identity-details"

interface OutcomeBase {
  id: string
  kind: Identity["identity_type"]
  identifier: string
  /** ISO date-time the lookup ran. */
  at: string
}

/** A lookup that came back: the identity found, or why it couldn't be verified. */
export type LookupOutcome = (OutcomeBase & { verification: IdentityVerification }) | (OutcomeBase & { failure: string })

/** The watchlist answer as a badge: the service may not say. */
function watchlistBadge(isWatchlisted: boolean | null): { tone: Tone; text: string; icon: LucideIcon } {
  if (isWatchlisted === true) return { tone: "danger", text: "On a watchlist", icon: ShieldAlert }
  if (isWatchlisted === false) return { tone: "success", text: "Not on a watchlist", icon: ShieldCheck }
  return { tone: "neutral", text: "Watchlist not reported", icon: ShieldQuestion }
}

/** The person's or company's name as the service gave it. */
export function identityName(identity: Identity): string {
  return identity.name || `${identity.first_name} ${identity.last_name}`.trim() || "Name not returned"
}

/** Where a verified answer came from: the service just now, or a record verified earlier. */
function sourceLine({ identity, from_service: isFresh }: IdentityVerification): string {
  if (isFresh) return "Checked with the identity service just now"
  const who = identity.verified_by ? ` by ${identity.verified_by.first_name} ${identity.verified_by.last_name}` : ""
  return `From our records, verified ${formatDateTime(identity.verified_at)}${who}`
}

/** The coloured strip across the top of the result: verified or not, what was checked, and where the answer came from. */
function StatusBanner({ outcome }: { outcome: LookupOutcome }) {
  const isVerified = "verification" in outcome
  const Icon = isVerified ? ShieldCheck : CircleX
  const label = LOOKUPS[outcome.kind].label
  return (
    <div
      className={cn(
        "flex items-center gap-3 border-b px-5 py-3.5 sm:px-6",
        isVerified ? "border-success/20 bg-success/[0.07]" : "border-destructive/20 bg-destructive/[0.06]",
      )}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full",
          isVerified ? "bg-success/15 text-success" : "bg-destructive/12 text-destructive",
        )}
      >
        <Icon className="size-[18px]" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold">{isVerified ? `${label} verified` : `Couldn't verify this ${label}`}</p>
        <p className="text-xs break-words text-muted-foreground">
          <span className="font-mono text-foreground/80">{outcome.identifier}</span>
          {isVerified && ` · ${sourceLine(outcome.verification)}`}
        </p>
      </div>
    </div>
  )
}

/** Who the identity belongs to, with the watchlist answer beside the name. */
function Profile({ identity }: { identity: Identity }) {
  const name = identityName(identity)
  const watchlist = watchlistBadge(identity.is_watchlisted)
  return (
    <div className="flex items-center gap-4 px-5 pt-5 sm:px-6">
      <InitialsAvatar name={name} className="size-14 rounded-2xl text-base" />
      <div className="min-w-0">
        <h2 className="text-xl font-semibold tracking-tight break-words">{name}</h2>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <ToneBadge tone={watchlist.tone} icon={<watchlist.icon aria-hidden />}>
            {watchlist.text}
          </ToneBadge>
          <span className="text-xs text-muted-foreground">{identity.identity_type_label}</span>
        </div>
      </div>
    </div>
  )
}

/** The answer to one lookup, as a report: the status strip, then who it is and what the service returned. */
export function IdentityResult({ outcome }: { outcome: LookupOutcome }) {
  return (
    <div>
      <StatusBanner outcome={outcome} />
      {"verification" in outcome ? (
        <>
          <Profile identity={outcome.verification.identity} />
          <IdentityDetails identity={outcome.verification.identity} />
        </>
      ) : (
        <div className="space-y-3 px-5 py-5 sm:px-6">
          <p className="rounded-lg border border-destructive/20 bg-destructive/[0.04] px-4 py-3 text-sm">
            {outcome.failure}
          </p>
          <p className="text-sm text-muted-foreground">
            Check the number for typos and try again. For CAC and licences, the name must match the record exactly.
          </p>
        </div>
      )}
    </div>
  )
}
