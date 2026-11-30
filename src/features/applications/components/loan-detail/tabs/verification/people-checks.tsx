"use client"

import { CircleCheck, CircleDashed, CircleX, type LucideIcon } from "lucide-react"
import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { ToneBadge } from "@/components/shared/status-badge"
import { TONE_TEXT, type Tone } from "@/components/shared/tone"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { LoanDetail, LoanIdentityCheckType } from "@/features/api/types/loans/loans.types"
import { pluralize } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import type { VerificationResult } from "../../../../types"
import { nameOf, titleCase } from "../../format"
import {
  IDENTITY_CHECK,
  peopleOf,
  personCheck,
  REQUIRED_FOR_EVERYONE,
  type ApplicationPerson,
  type IdentityCheckResult,
} from "./identity-checks"
import { RunOneButton, type SingleCheck } from "./run-one-check"
import { personSingleCheck } from "./single-check"

type CheckState = "passed" | "failed" | "not_run"

/** How each state of a check looks: its icon, colour and word. */
const CHECK_STATE: Record<CheckState, { icon: LucideIcon; tone: Tone; word: string }> = {
  passed: { icon: CircleCheck, tone: "success", word: "Passed" },
  failed: { icon: CircleX, tone: "danger", word: "Failed" },
  not_run: { icon: CircleDashed, tone: "neutral", word: "Not run yet" },
}

/** A check's state from its latest result. */
function stateOf(result: VerificationResult | null): CheckState {
  if (!result) return "not_run"
  return result.status === "passed" ? "passed" : "failed"
}

interface PersonResult {
  type: LoanIdentityCheckType
  result: VerificationResult | null
}

/** Where the person stands overall, for the badge beside their name. */
function OverallBadge({ results }: { results: PersonResult[] }) {
  const failed = results.filter(({ result }) => stateOf(result) === "failed").length
  const notRun = results.filter(({ result }) => stateOf(result) === "not_run").length
  if (failed > 0) {
    return <ToneBadge tone="danger">{pluralize(failed, "check")} failed</ToneBadge>
  }
  if (notRun > 0) return <ToneBadge tone="neutral">{pluralize(notRun, "check")} to run</ToneBadge>
  return (
    <ToneBadge tone="success" icon={<CircleCheck aria-hidden />}>
      All passed
    </ToneBadge>
  )
}

/** One check on its own row: icon, name and result, the reason when it failed, and a way to run it again. */
function CheckRow({
  type,
  result,
  onRun,
}: PersonResult & {
  /** Runs this check on its own; left out when it passed or the person can't run checks. */
  onRun?: () => void
}) {
  const state = stateOf(result)
  const { icon: Icon, tone, word } = CHECK_STATE[state]
  return (
    <li className="flex items-start gap-3 px-3.5 py-2.5">
      <Icon className={cn("mt-0.5 size-4 shrink-0", TONE_TEXT[tone])} aria-hidden />
      <div className="min-w-0 flex-1">
        <div className="text-sm">
          <span className="font-medium">{IDENTITY_CHECK[type].label}</span>
          <span className={cn("ml-2", state === "passed" ? "text-muted-foreground" : TONE_TEXT[tone])}>{word}</span>
        </div>
        {state === "failed" && result?.detail && (
          <p className="mt-0.5 text-xs text-muted-foreground">{result.detail}</p>
        )}
      </div>
      {onRun && <RunOneButton hasFailed={state === "failed"} onRun={onRun} />}
    </li>
  )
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
        <OverallBadge results={results} />
      </div>
      <ul className="divide-y divide-border/70 rounded-lg border border-border/80 sm:ml-12">
        {results.map(({ type, result }) => {
          const single = onRun && result?.status !== "passed" ? personSingleCheck(type, person) : null
          return <CheckRow key={type} type={type} result={result} onRun={single ? () => onRun?.(single) : undefined} />
        })}
      </ul>
    </li>
  )
}

/**
 * The next of kin's and guarantors' BVN and NIN checks, one person at a time. Every one must pass before the
 * application can leave verification; a failure shows the identity service's reason under it.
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
          {people.map((person) => (
            <PersonChecks
              key={person.record.id}
              person={person}
              results={REQUIRED_FOR_EVERYONE.map((type) => ({
                type,
                result: personCheck(type, person.record, session, loan.updated_at),
              }))}
              onRun={onRun}
            />
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
