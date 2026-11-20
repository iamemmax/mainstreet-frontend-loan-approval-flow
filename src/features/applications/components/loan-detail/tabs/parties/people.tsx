"use client"

import { Phone } from "lucide-react"
import { MaskedValue } from "@/components/shared/masked-value"
import type { Guarantor, NextOfKin as NextOfKinRecord } from "@/features/api/types/loans/loans.types"
import { formatDate } from "@/lib/format/date"
import { Avatar, Section } from "../../../detail/ui"
import { naira, nameOf } from "../../format"

/** "Born 4 Mar 1985"; blank when there's no date. */
function bornOn(dateOfBirth: string): string {
  return dateOfBirth ? `Born ${formatDate(dateOfBirth, "d MMM yyyy")}` : ""
}

/** "Trader · ₦250,000/month". */
function work(person: NextOfKinRecord): string {
  return `${person.occupation} · ${naira(person.monthly_income)}/month`
}

/** One person in a list: avatar, name and masked phone (the eye reveals it), their relationship, then a few lines. */
function Person({ name, role, lines, phone }: { name: string; role: string; lines: string[]; phone: string }) {
  return (
    <li className="flex gap-4 px-6 py-4">
      <Avatar name={name} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="font-semibold">{name}</span>
          <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap text-muted-foreground">
            <Phone className="size-3.5" aria-hidden />
            <MaskedValue value={phone} kind="phone" className="text-foreground" />
          </span>
        </div>
        <div className="text-[13px] font-medium text-primary">{role}</div>
        {lines.filter(Boolean).map((line) => (
          <div key={line} className="mt-0.5 text-sm text-muted-foreground">
            {line}
          </div>
        ))}
      </div>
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
          {guarantors.map((guarantor) => (
            <Person
              key={guarantor.id}
              name={nameOf(guarantor)}
              role={guarantor.relationship_to_applicant}
              lines={[bornOn(guarantor.date_of_birth), work(guarantor), guarantor.address]}
              phone={guarantor.phone}
            />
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
        <Person
          name={nameOf(nextOfKin)}
          role={nextOfKin.relationship_to_applicant}
          lines={[bornOn(nextOfKin.date_of_birth), work(nextOfKin), nextOfKin.address]}
          phone={nextOfKin.phone}
        />
      </ul>
    </Section>
  )
}
