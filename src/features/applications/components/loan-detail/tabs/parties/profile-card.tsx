"use client"

import { Mail, MapPin, Phone, UserRound } from "lucide-react"
import type { ReactNode } from "react"
import { MaskedValue } from "@/components/shared/masked-value"
import { RevealToggle, useTimedReveal } from "@/components/shared/reveal-toggle"
import { Card } from "@/components/ui/card"
import type { LoanApplicant } from "@/features/api/types/loans/loans.types"
import { formatDate } from "@/lib/format/date"
import { workTypeLabel } from "../../../loan-application/work-type-label"
import { nameOf, titleCase } from "../../format"

/** A masked number in the fixed-width face the workflow page uses; a dash when there's none. */
function Hidden({
  value,
  kind,
  revealed,
}: {
  value: string
  kind: "account" | "bvn" | "nin" | "id"
  revealed: boolean
}) {
  if (!value) return <span>—</span>
  return <MaskedValue value={value} kind={kind} revealed={revealed} className="font-mono" />
}

/**
 * The applicant's card, laid out like the workflow page's: who they are and how to reach them, then the account
 * and identity numbers. The API sends the numbers in full, so they're masked here; one button shows them all.
 */
export function ProfileCard({ applicant }: { applicant: LoanApplicant }) {
  const { allowed, revealed, toggle } = useTimedReveal()
  const ids: [string, ReactNode][] = [
    ["Current account", <Hidden key="account" value={applicant.account_number} kind="account" revealed={revealed} />],
    ["BVN", <Hidden key="bvn" value={applicant.bvn} kind="bvn" revealed={revealed} />],
    ["NIN", <Hidden key="nin" value={applicant.nin} kind="nin" revealed={revealed} />],
    ["Date of birth", formatDate(applicant.date_of_birth)],
    ["ID number", <Hidden key="id" value={applicant.id_number} kind="id" revealed={revealed} />],
  ]
  const contacts = [
    {
      icon: Phone,
      key: "phone",
      value: <MaskedValue value={applicant.phone} kind="phone" revealed={revealed} className="text-foreground" />,
      nowrap: true,
    },
    { icon: Mail, key: "email", value: applicant.email, nowrap: false },
    { icon: MapPin, key: "address", value: applicant.address, nowrap: false },
  ]

  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-col gap-5 px-6 py-5 md:flex-row md:items-center">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
          <UserRound className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight">{titleCase(nameOf(applicant))}</h2>
            <p className="text-sm text-muted-foreground">
              {workTypeLabel(applicant.sector.name)}: {applicant.type_of_work.name} · {applicant.sector.name}
            </p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
            {contacts.map(({ icon: Icon, key, value, nowrap }) => (
              <span
                key={key}
                className={`inline-flex items-center gap-1.5 text-muted-foreground ${nowrap ? "whitespace-nowrap" : ""}`}
              >
                <Icon className="size-3.5" aria-hidden />
                <span className="text-foreground">{value}</span>
              </span>
            ))}
          </div>
        </div>
        {allowed && (
          <div className="md:self-start">
            <RevealToggle revealed={revealed} onToggle={toggle} />
          </div>
        )}
      </div>
      <dl className="grid grid-cols-2 border-t @2xl:grid-cols-4 [&>div]:border-border/70 [&>div]:px-6 [&>div]:py-4 @2xl:[&>div:not(:last-child)]:border-r @max-2xl:[&>div:nth-child(odd)]:border-r @max-2xl:[&>div:nth-child(-n+2)]:border-b">
        {ids.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[13px] text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-[15px] font-medium whitespace-nowrap">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
