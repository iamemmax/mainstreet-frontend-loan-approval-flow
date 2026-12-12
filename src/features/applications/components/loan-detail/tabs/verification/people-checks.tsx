"use client"

import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { LoanDetail, LoanIdentityCheckType } from "@/features/api/types/loans/loans.types"
import type { VerificationResult } from "../../../../types"
import { nameOf, titleCase } from "../../format"
import { CheckRow, OverallBadge, stateOf } from "./check-row"
import {
  IDENTITY_CHECK,
  numberFor,
  peopleOf,
  personCheck,
  REQUIRED_FOR_EVERYONE,
  type ApplicationPerson,
  type IdentityCheckResult,
} from "./identity-checks"
import { RunOneButton, type SingleCheck } from "./run-one-check"
import { personSingleCheck } from "./single-check"

interface PersonResult {
  type: LoanIdentityCheckType
  result: VerificationResult | null
  /** False when the number was left blank, so there's nothing to check. */
  hasNumber: boolean
}

/** One person: who they are, where they stand overall, then each of their checks. */
function PersonChecks({
  person,
  results,
  onRun,
}: {
  person: ApplicationPerson
  results: PersonResult[]
  onRun?: (check: SingleCheck) => void
}) {
  const name = titleCase(nameOf(person.record))
  return (
    <li className="space-y-3 px-6 py-4">
      <div className="flex items-center gap-3">
        <InitialsAvatar name={name} className="size-9 text-[11px]" />
        <div className="min-w-0 flex-1">
          <div className="font-medium break-words">{name}</div>
          <div className="text-xs text-muted-foreground">{person.role}</div>
        </div>
        <OverallBadge states={results.filter(({ hasNumber }) => hasNumber).map(({ result }) => stateOf(result))} />
      </div>
      <ul className="divide-y divide-border/70 rounded-lg border border-border/80 sm:ml-12">
        {results.map(({ type, result, hasNumber }) => {
          const { label } = IDENTITY_CHECK[type]
          if (!hasNumber) {
            return <CheckRow key={type} label={label} state="not_run" isOptional detail={`No ${label} was given.`} />
          }
          const state = stateOf(result)
          const single = onRun && result?.status !== "passed" ? personSingleCheck(type, person) : null
          return (
            <CheckRow
              key={type}
              label={label}
              state={state}
              detail={state === "failed" ? result?.detail : undefined}
              action={single && <RunOneButton hasFailed={state === "failed"} onRun={() => onRun?.(single)} />}
            />
          )
        })}
      </ul>
    </li>
  )
}

/**
 * The guarantors' BVN and NIN checks, one person at a time. Each number given must pass before the application can
 * leave verification; one left blank shows as not given. A failure shows the identity service's reason under it.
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
        <CardTitle>Guarantors</CardTitle>
        <CardDescription>Each BVN and NIN given must pass before the application can move on</CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <ul className="divide-y">
          {people.map((person) => (
            <PersonChecks
              key={person.record.id}
              person={person}
              results={REQUIRED_FOR_EVERYONE.map((type) => ({
                type,
                result: personCheck(type, person.record, session, loan.updated_at),
                hasNumber: Boolean(numberFor(type, person.record)),
              }))}
              onRun={onRun}
            />
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
