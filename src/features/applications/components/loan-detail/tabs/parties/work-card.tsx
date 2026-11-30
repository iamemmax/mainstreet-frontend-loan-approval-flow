"use client"

import { Building2, MapPin, Store } from "lucide-react"
import type { ReactNode } from "react"
import type { LoanApplicant } from "@/features/api/types/loans/loans.types"
import { Section } from "../../../detail/ui"
import { workTypeLabel } from "../../../loan-application/work-type-label"

/** One figure in the small grid: label over value. */
function Tile({ label, children, mono }: { label: string; children: ReactNode; mono?: boolean }) {
  return (
    <div className="min-w-0 bg-card px-4 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={mono ? "mt-0.5 truncate font-mono text-sm" : "mt-0.5 truncate text-[15px] font-medium"}>
        {children}
      </dd>
    </div>
  )
}

/** An address with its pin. */
function Address({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <MapPin className="size-4" aria-hidden />
      </span>
      <div className="min-w-0">
        <div className="text-xs text-muted-foreground">{label}</div>
        <p className="text-sm font-medium break-words">{value || "—"}</p>
      </div>
    </div>
  )
}

/** The applicant's business: what it does, how long it's run, its registration, and where it is. */
export function WorkCard({ applicant }: { applicant: LoanApplicant }) {
  const isSameAddress =
    applicant.registered_address.trim().toLowerCase() === applicant.business_address.trim().toLowerCase()
  return (
    <Section title="Work" description="The applicant's business and where it operates">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/[0.08] text-primary">
            <Store className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">{workTypeLabel(applicant.sector.name)}</div>
            <div className="font-semibold first-letter:uppercase">{applicant.type_of_work.name}</div>
          </div>
          <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
            <Building2 className="size-3.5 text-muted-foreground" aria-hidden />
            {applicant.sector.name}
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border/80 bg-border/60">
          <Tile label="Years in operation">{applicant.years_in_operation} years</Tile>
          <Tile label="State">{applicant.state || "—"}</Tile>
          <Tile label="RC number" mono>
            {applicant.rc_number || "—"}
          </Tile>
          <Tile label="TIN" mono>
            {applicant.tin_number || "—"}
          </Tile>
        </dl>

        <div className="space-y-3 pt-1">
          <Address label="Business address" value={applicant.business_address} />
          {isSameAddress ? (
            <p className="pl-11 text-xs text-muted-foreground">Registered at the same address.</p>
          ) : (
            <Address label="Registered address" value={applicant.registered_address} />
          )}
        </div>
      </div>
    </Section>
  )
}
