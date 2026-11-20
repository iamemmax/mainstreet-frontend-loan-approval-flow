"use client"

import { CircleCheck, CircleDashed, CircleX } from "lucide-react"
import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { ToneBadge } from "@/components/shared/status-badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import type { VerificationResult } from "../../../../types"
import { nameOf } from "../../format"
import {
  IDENTITY_CHECK,
  peopleOf,
  personCheck,
  REQUIRED_FOR_EVERYONE,
  type IdentityCheckResult,
} from "./identity-checks"
import { RunOneButton, type SingleCheck } from "./run-one-check"
import { personSingleCheck } from "./single-check"

/** A check's badge: passed, failed, or not run yet. */
function CheckBadge({ label, result }: { label: string; result: VerificationResult | null }) {
  if (!result) {
    return (
      <ToneBadge tone="neutral" icon={<CircleDashed aria-hidden />}>
        {label} not run
      </ToneBadge>
    )
  }
  if (result.status === "passed") {
    return (
      <ToneBadge tone="success" icon={<CircleCheck aria-hidden />}>
        {label} passed
      </ToneBadge>
    )
  }
  return (
    <ToneBadge tone="danger" icon={<CircleX aria-hidden />}>
      {label} failed
    </ToneBadge>
  )
}

/**
 * The next of kin's and guarantors' BVN and NIN checks, each person on a row. Every one must pass before the
 * application can leave verification; a failure shows the identity service's reason underneath.
 */
export function PeopleChecks({
  loan,
  session,
  onRun,
}: {
  loan: LoanDetail
  session: IdentityCheckResult[]
  /** Runs one person's check on its own; left out for anyone who can't run checks. */
  onRun?: (check: SingleCheck) => void
}) {
  const people = peopleOf(loan).filter((person) => person.role !== "Applicant")
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Guarantors and next of kin</CardTitle>
        <CardDescription>Everyone&apos;s BVN and NIN must pass before the application can move on</CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <ul className="divide-y">
          {people.map((person) => {
            const results = REQUIRED_FOR_EVERYONE.map((type) => ({
              type,
              result: personCheck(type, person.record, session, loan.updated_at),
            }))
            const failures = results.filter(({ result }) => result?.status === "failed")
            return (
              <li key={person.record.id} className="flex flex-wrap items-start gap-3 px-6 py-4">
                <InitialsAvatar name={nameOf(person.record)} className="size-9 text-[11px]" />
                <div className="min-w-0 flex-1">
                  <div className="font-medium">{nameOf(person.record)}</div>
                  <div className="text-xs text-muted-foreground">{person.role}</div>
                  {failures.map(({ type, result }) => (
                    <p key={type} className="mt-1.5 text-sm text-destructive">
                      {result?.detail}
                    </p>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {results.map(({ type, result }) => {
                    const single = onRun && result?.status !== "passed" ? personSingleCheck(type, person) : null
                    return (
                      <span key={type} className="inline-flex items-center gap-1.5">
                        <CheckBadge label={IDENTITY_CHECK[type].label} result={result} />
                        {single && (
                          <RunOneButton hasFailed={result?.status === "failed"} onRun={() => onRun?.(single)} />
                        )}
                      </span>
                    )
                  })}
                </div>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}
