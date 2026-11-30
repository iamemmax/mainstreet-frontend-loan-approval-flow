"use client"

import type { ReactNode } from "react"
import { InitialsAvatar } from "@/components/shared/initials-avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatDateTime } from "@/lib/format/date"
import type { VerificationResult } from "../../../../types"
import { CHECK_GROUPS, CHECK_LABELS } from "../../../detail/constants"
import { nameOf, titleCase } from "../../format"
import { CheckRow, OverallBadge, stateOf } from "./check-row"
import type { CheckKind } from "./loan-checks"

/** "Identity service · 19 Nov 2026, 10:00", once a check has run. */
function ranBy(result: VerificationResult | undefined) {
  return result ? `${result.provider} · ${formatDateTime(result.at)}` : undefined
}

/**
 * Every check on the applicant in one card, by group (identity, income, bureaus, screening), each on its own row
 * with its result or why it hasn't run. Optional checks show but never count against them.
 */
export function ApplicantChecks({
  loan,
  required,
  optional = [],
  results,
  noteFor,
  actionFor,
}: {
  loan: LoanDetail
  required: CheckKind[]
  /** Shown in their group but not counted. */
  optional?: readonly CheckKind[]
  results: Map<CheckKind, VerificationResult>
  /** Why a check hasn't run, when the application explains it; empty otherwise. */
  noteFor: (kind: CheckKind) => string
  /** The button to run one check on its own, or nothing when it can't be run. */
  actionFor?: (kind: CheckKind) => ReactNode
}) {
  const name = titleCase(nameOf(loan.loan_applicant))
  const groups = CHECK_GROUPS.map((group) => ({
    title: group.title,
    kinds: group.kinds.filter((kind) => required.includes(kind) || optional.includes(kind)),
  })).filter((group) => group.kinds.length > 0)

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Applicant</CardTitle>
        <CardDescription>Identity, income, credit bureaus and screening</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex items-center gap-3">
          <InitialsAvatar name={name} className="size-9 text-[11px]" />
          <div className="min-w-0 flex-1">
            <div className="font-medium break-words">{name}</div>
            <div className="text-xs text-muted-foreground">{loan.reference}</div>
          </div>
          <OverallBadge states={required.map((kind) => stateOf(results.get(kind)))} />
        </div>
        {groups.map((group) => (
          <section key={group.title} className="space-y-2 sm:ml-12">
            <h3 className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{group.title}</h3>
            <ul className="divide-y divide-border/70 rounded-lg border border-border/80">
              {group.kinds.map((kind) => {
                const result = results.get(kind)
                return (
                  <CheckRow
                    key={kind}
                    label={CHECK_LABELS[kind].name}
                    state={stateOf(result)}
                    detail={result ? result.detail : noteFor(kind) || undefined}
                    meta={ranBy(result)}
                    isOptional={optional.includes(kind)}
                    action={actionFor?.(kind)}
                  />
                )
              })}
            </ul>
          </section>
        ))}
      </CardContent>
    </Card>
  )
}
