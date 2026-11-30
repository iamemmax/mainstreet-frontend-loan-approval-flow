"use client"

import { differenceInYears } from "date-fns"
import { BadgeCheck, CircleDashed } from "lucide-react"
import type { ReactNode } from "react"
import { MaskedValue } from "@/components/shared/masked-value"
import { RevealToggle, useTimedReveal } from "@/components/shared/reveal-toggle"
import type { Guarantor, NextOfKin as NextOfKinRecord } from "@/features/api/types/loans/loans.types"
import { formatDate } from "@/lib/format/date"
import { pluralize } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { Avatar, Section } from "../../../detail/ui"
import { naira, nameOf, titleCase } from "../../format"

/** A small label over its value. */
function Detail({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-medium break-words">{children || "—"}</dd>
    </div>
  )
}

/** Whether an identity number has been checked: a quiet line of text with an icon, not a badge. */
function CheckStatus({ verified }: { verified: boolean }) {
  if (verified) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
        <BadgeCheck className="size-3.5" aria-hidden /> Verified
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <CircleDashed className="size-3.5" aria-hidden /> Not verified
    </span>
  )
}

/** One identity number: its label, the number behind the eye, and whether it's been verified. */
function IdentityRow({
  label,
  value,
  kind,
  verified,
  revealed,
}: {
  label: string
  value: string
  kind: "bvn" | "nin" | "id"
  /** Left out for numbers that aren't checked on their own. */
  verified?: boolean
  /** Shown in full: the person's "Show numbers" button controls every number on them. */
  revealed: boolean
}) {
  return (
    <div className="flex items-center gap-3 px-3.5 py-2">
      <dt className="w-9 shrink-0 text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="min-w-0 flex-1 text-sm">
        {value ? <MaskedValue value={value} kind={kind} revealed={revealed} className="text-foreground" /> : "—"}
      </dd>
      {verified !== undefined && <CheckStatus verified={verified} />}
    </div>
  )
}

/** The name in full, then a chip for their role on the application and their relationship to the applicant. */
function PersonHeader({
  name,
  role,
  relationship,
  action,
}: {
  name: string
  role?: string
  relationship: string
  /** At the header's end, e.g. the "Show numbers" button. */
  action?: ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <Avatar name={name} />
      <div className="min-w-0 flex-1">
        <div className="font-semibold break-words">{name}</div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          {role && <span className="rounded-md bg-primary/[0.08] px-1.5 py-0.5 font-medium text-primary">{role}</span>}
          {/* Sentence case: "Brother-in-law", not "Brother-In-Law". */}
          {relationship && <span className="inline-block lowercase first-letter:uppercase">{relationship}</span>}
        </div>
      </div>
      {action}
    </div>
  )
}

/**
 * One person: who they are, how to reach them and their details, then their identity numbers. One button shows or
 * hides all their numbers at once, instead of an eye on each.
 */
function Person({ person, role }: { person: NextOfKinRecord; role?: string }) {
  const { allowed, revealed, toggle } = useTimedReveal()
  const name = titleCase(nameOf(person))
  const age = person.date_of_birth ? differenceInYears(new Date(), new Date(person.date_of_birth)) : null
  return (
    <li className="space-y-4 px-6 py-5">
      <PersonHeader
        name={name}
        role={role}
        relationship={person.relationship_to_applicant}
        action={allowed && <RevealToggle revealed={revealed} onToggle={toggle} />}
      />

      <dl className="grid grid-cols-2 gap-x-6 gap-y-3.5">
        <Detail label="Phone">
          <MaskedValue value={person.phone} kind="phone" revealed={revealed} className="text-foreground" />
        </Detail>
        <Detail label="Monthly income">{person.monthly_income && naira(person.monthly_income)}</Detail>
        <Detail label="Occupation">{person.occupation}</Detail>
        <Detail label="Date of birth">
          {person.date_of_birth && (
            <>
              {formatDate(person.date_of_birth, "d MMM yyyy")}
              <span className="font-normal text-muted-foreground"> · {age} yrs</span>
            </>
          )}
        </Detail>
        <Detail label="Address" className="col-span-2">
          {person.address}
        </Detail>
      </dl>

      <dl className="divide-y divide-border/70 rounded-lg border border-border/80">
        <IdentityRow label="BVN" value={person.bvn} kind="bvn" verified={person.bvn_verified} revealed={revealed} />
        <IdentityRow label="NIN" value={person.nin} kind="nin" verified={person.nin_verified} revealed={revealed} />
        {person.id_number && <IdentityRow label="ID" value={person.id_number} kind="id" revealed={revealed} />}
      </dl>
    </li>
  )
}

/** The guarantors who stand behind the loan, with their work and income. */
export function Guarantors({ guarantors }: { guarantors: Guarantor[] }) {
  return (
    <Section
      title="Guarantors"
      description={
        guarantors.length
          ? `${pluralize(guarantors.length, "person", "people")} standing behind the loan`
          : "No guarantor recorded"
      }
      flush={guarantors.length > 0}
    >
      {guarantors.length > 0 && (
        <ul className="divide-y">
          {guarantors.map((guarantor, index) => (
            <Person key={guarantor.id} person={guarantor} role={`Guarantor ${index + 1}`} />
          ))}
        </ul>
      )}
    </Section>
  )
}

/** Who to contact about the applicant if they can't be reached. */
export function NextOfKin({ nextOfKin }: { nextOfKin: NextOfKinRecord }) {
  return (
    <Section title="Next of kin" description="Who to contact if the applicant can't be reached" flush>
      <ul>
        <Person person={nextOfKin} />
      </ul>
    </Section>
  )
}
