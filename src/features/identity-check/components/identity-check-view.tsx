"use client"

import { useMutation } from "@tanstack/react-query"
import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import type { IdentityType } from "@/features/api/types/identities/identities.types"
import { getApiErrorDetails } from "@/lib/api/errors"
import { LOOKUPS } from "../utils/lookups"
import { IdentityResult, type LookupOutcome } from "./identity-result"
import { KindPicker } from "./kind-picker"
import { LookupForm } from "./lookup-form"
import { RecentLookups } from "./recent-lookups"
import { ResultEmpty, ResultLoading } from "./result-placeholder"

/** How many earlier lookups the page keeps in view. */
const HISTORY_LIMIT = 8

const PANEL = "overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_1px_2px_0_rgb(16_24_40/0.04)]"

/** Why a lookup failed, in plain words: the service's own reason when it couldn't verify the details. */
function failureMessage(error: unknown): string {
  const { status, message } = getApiErrorDetails(error)
  if (status === 400) return message || "The identity service couldn't verify these details."
  if (status === 403) return "Your role can't run identity lookups."
  return "The identity service is unavailable right now. Try again in a few minutes."
}

/** The request for one lookup, with the kind and what was typed. */
interface LookupRequest {
  kind: IdentityType
  values: Record<string, string>
}

/**
 * A quick identity lookup outside any application: pick BVN, NIN, CAC or licence, enter the details, and read the
 * identity service's answer as a report. This session's lookups stay listed under the form.
 */
export function IdentityCheckView() {
  const [kind, setKind] = useState<IdentityType>("BVN")
  const [outcomes, setOutcomes] = useState<LookupOutcome[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const lookup = useMutation({
    mutationFn: ({ kind: requested, values }: LookupRequest) => LOOKUPS[requested].request(values),
    // A failure is the answer here, so it shows on the page instead of the error modal.
    meta: { handlesOwnErrors: true },
  })

  const record = (outcome: LookupOutcome) => {
    setOutcomes((current) => [outcome, ...current].slice(0, HISTORY_LIMIT))
    setSelectedId(outcome.id)
  }

  const run = (values: Record<string, string>) => {
    const identifier = LOOKUPS[kind].identifierOf(values)
    const at = new Date().toISOString()
    const id = `${at}-${identifier}`
    lookup.mutate(
      { kind, values },
      {
        onSuccess: (verification) => record({ id, kind, identifier, at, verification }),
        onError: (error) => record({ id, kind, identifier, at, failure: failureMessage(error) }),
      },
    )
  }

  /** Switches the check, and shows the latest answer of that kind, or its empty state when there's none yet. */
  const pickKind = (next: IdentityType) => {
    setKind(next)
    setSelectedId(outcomes.find((outcome) => outcome.kind === next)?.id ?? null)
  }

  /** Shows an earlier answer, with the picker on its kind so the two sides agree. */
  const showOutcome = (outcome: LookupOutcome) => {
    setKind(outcome.kind)
    setSelectedId(outcome.id)
  }

  const selected = outcomes.find((outcome) => outcome.id === selectedId) ?? null
  const pendingKind = lookup.isPending ? lookup.variables?.kind : undefined

  return (
    <div className="space-y-6">
      <PageHeader
        title="Identity check"
        description="Verify a BVN, NIN, CAC registration or driver's licence with the identity service."
      />
      {/* On a phone the result follows the form, before the recent lookups; on wide screens it fills the right. */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)]">
        <section aria-label="New lookup" className={`lg:col-start-1 lg:row-start-1 ${PANEL}`}>
          <div className="space-y-4 p-5">
            <KindPicker value={kind} onChange={pickKind} />
            <div className="border-t pt-4">
              <h2 className="text-sm font-semibold">{LOOKUPS[kind].title}</h2>
              <p className="mt-0.5 mb-4 text-xs text-muted-foreground">
                A number verified before comes back from our records straight away.
              </p>
              <LookupForm key={kind} kind={kind} isPending={lookup.isPending} onSubmit={run} />
            </div>
          </div>
        </section>

        <section
          aria-label="Result"
          aria-live="polite"
          className={`@container min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 ${PANEL}`}
        >
          {pendingKind && <ResultLoading label={LOOKUPS[pendingKind].label} />}
          {!pendingKind && selected && <IdentityResult outcome={selected} />}
          {!pendingKind && !selected && <ResultEmpty kind={kind} />}
        </section>

        {outcomes.length > 0 && (
          <section aria-label="Recent lookups" className={`lg:col-start-1 lg:row-start-2 ${PANEL}`}>
            <h2 className="border-b px-5 py-3 text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
              Recent lookups · {outcomes.length}
            </h2>
            <div className="p-2">
              <RecentLookups outcomes={outcomes} selectedId={selectedId} onSelect={showOutcome} />
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
