"use client"

import { ShieldCheck, ShieldQuestion } from "lucide-react"
import { ToneBadge } from "@/components/shared/status-badge"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { Masked, nameOf, titleCase } from "../../format"
import { Particular } from "./particulars"

/** Whether the guarantor's BVN passed the identity check. */
function BvnCheck({ verified }: { verified: boolean }) {
  if (verified) {
    return (
      <ToneBadge tone="success" icon={<ShieldCheck aria-hidden />} className="h-6">
        BVN verified
      </ToneBadge>
    )
  }
  return (
    <ToneBadge tone="neutral" icon={<ShieldQuestion aria-hidden />} className="h-6">
      Not verified
    </ToneBadge>
  )
}

/**
 * Each guarantor as the CAM lists them for the analyst to confirm: name, what they do, where, how to reach them and
 * their BVN, with whether that BVN passed the identity check.
 */
export function VerifiedGuarantors({ loan }: { loan: LoanDetail }) {
  if (loan.guarantors.length === 0) {
    return <p className="text-sm text-muted-foreground">No guarantors on this application.</p>
  }
  return (
    <ol className="grid gap-4 @3xl:grid-cols-2">
      {loan.guarantors.map((guarantor) => (
        <li key={guarantor.id} className="rounded-xl border border-border/80 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs text-muted-foreground">Guarantor {guarantor.position + 1}</div>
              <div className="truncate font-semibold">{titleCase(nameOf(guarantor))}</div>
            </div>
            <BvnCheck verified={guarantor.bvn_verified} />
          </div>
          <dl className="grid gap-x-6 gap-y-3 @lg:grid-cols-2">
            <Particular label="Nature of business">{guarantor.occupation}</Particular>
            <Particular label="Relationship">{guarantor.relationship_to_applicant}</Particular>
            <Particular label="Phone">{guarantor.phone}</Particular>
            <Particular label="BVN">
              <Masked value={guarantor.bvn} />
            </Particular>
            <Particular label="Address" wide>
              {guarantor.address}
            </Particular>
          </dl>
        </li>
      ))}
    </ol>
  )
}
