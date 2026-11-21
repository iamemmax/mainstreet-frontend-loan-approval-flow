"use client"

import { differenceInYears } from "date-fns"
import { BadgeCheck, Phone } from "lucide-react"
import type { ReactNode } from "react"
import { MaskedValue } from "@/components/shared/masked-value"
import { ToneBadge } from "@/components/shared/status-badge"
import type { Guarantor, NextOfKin as NextOfKinRecord } from "@/features/api/types/loans/loans.types"
import { formatDate } from "@/lib/format/date"
import { cn } from "@/lib/utils"
import { Avatar, Section } from "../../../detail/ui"
import { naira, nameOf, titleCase } from "../../format"

/** A small label over its value. */
function Detail({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium break-words">{children || "—"}</dd>
    </div>
  )
}

/** One identity number on its own row: the label, the number behind the eye, and whether it's been verified. */
function IdentityRow({
  label,
  value,
  kind,
  verified,
}: {
  label: string
  value: string
  kind: "bvn" | "nin" | "id"
  /** Left out for numbers that aren't checked on their own. */
  verified?: boolean
}) {
  return (
    <div className="flex min-h-12 items-center gap-3 px-4 py-2">
      <dt className="w-10 shrink-0 text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="min-w-0 flex-1 text-sm">
        {value ? <MaskedValue value={value} kind={kind} className="font-mono text-foreground" /> : "—"}
      </dd>
      {verified !== undefined &&
        (verified ? (
          <ToneBadge tone="success" icon={<BadgeCheck aria-hidden />} className="h-6">
            Verified
          </ToneBadge>
        ) : (
          <ToneBadge tone="neutral" className="h-6">
            Not verified
          </ToneBadge>
        ))}
    </div>
  )
}

/** One person: who they are to the applicant and how to reach them, their details, then their identity numbers. */
function Person({ person, label }: { person: NextOfKinRecord; label?: string }) {
  const name = titleCase(nameOf(person))
  const age = person.date_of_birth ? differenceInYears(new Date(), new Date(person.date_of_birth)) : null
  return (
    <li className="px-6 py-5">
      <div className="flex items-center gap-3">
        <Avatar name={name} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{name}</div>
          <div className="truncate text-[13px] text-muted-foreground">
            {[label, person.relationship_to_applicant].filter(Boolean).join(" · ")}
          </div>
        </div>
        <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-border/80 px-3 py-1 text-sm sm:inline-flex">
          <Phone className="size-3.5 text-muted-foreground" aria-hidden />
          <MaskedValue value={person.phone} kind="phone" className="text-foreground" />
        </span>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4">
        <Detail label="Phone" className="sm:hidden">
          <MaskedValue value={person.phone} kind="phone" className="text-foreground" />
        </Detail>
        <Detail label="Occupation">{person.occupation}</Detail>
        <Detail label="Monthly income">{person.monthly_income && naira(person.monthly_income)}</Detail>
        <Detail label="Date of birth">
          {person.date_of_birth && (
            <>
              {formatDate(person.date_of_birth, "d MMM yyyy")}
              <span className="font-normal text-muted-foreground"> · {age} yrs</span>
            </>
          )}
        </Detail>
        <Detail label="Address">{person.address}</Detail>
      </dl>

      <dl className="mt-5 divide-y divide-border/70 rounded-xl border border-border/80 bg-muted/30">
        <IdentityRow label="BVN" value={person.bvn} kind="bvn" verified={person.bvn_verified} />
        <IdentityRow label="NIN" value={person.nin} kind="nin" verified={person.nin_verified} />
        {person.id_number && <IdentityRow label="ID" value={person.id_number} kind="id" />}
      </dl>
    </li>
  )
}

/** The guarantors who stand behind the loan, with their work and income. */
export function Guarantors({ guarantors }: { guarantors: Guarantor[] }) {
  return (
    <Section
      title="Guarantors"
      description={guarantors.length ? undefined : "No guarantor recorded"}
      flush={guarantors.length > 0}
    >
      {guarantors.length > 0 && (
        <ul className="divide-y">
          {guarantors.map((guarantor, index) => (
            <Person key={guarantor.id} person={guarantor} label={`Guarantor ${index + 1}`} />
          ))}
        </ul>
      )}
    </Section>
  )
}

/** Who to contact about the applicant if they can't be reached. */
export function NextOfKin({ nextOfKin }: { nextOfKin: NextOfKinRecord }) {
  return (
    <Section title="Next of kin" flush>
      <ul>
        <Person person={nextOfKin} />
      </ul>
    </Section>
  )
}
