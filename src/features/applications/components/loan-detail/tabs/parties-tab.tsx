"use client"

import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { Facts, Section } from "../../detail/ui"
import { workTypeLabel } from "../../loan-application/work-type-label"
import { Collateral } from "./parties/collateral"
import { Documents, Statements } from "./parties/files"
import { Guarantors, NextOfKin } from "./parties/people"
import { ProfileCard } from "./parties/profile-card"

/**
 * Everyone and everything on the application, laid out like the workflow page's "Applicant & parties": the
 * applicant, their work beside the guarantors, statements, next of kin beside documents, then collateral.
 */
export function PartiesTab({ loan }: { loan: LoanDetail }) {
  const applicant = loan.loan_applicant
  return (
    <div className="space-y-5">
      <ProfileCard applicant={applicant} />

      <div className="grid gap-5 @4xl:grid-cols-2">
        <Section title="Work">
          <Facts
            items={[
              ["Sector", applicant.sector.name],
              [workTypeLabel(applicant.sector.name), applicant.type_of_work.name],
              ["Years in operation", `${applicant.years_in_operation} years`],
              ["State", applicant.state],
              ["RC number", applicant.rc_number || "—"],
              ["TIN", applicant.tin_number || "—"],
              ["Business address", applicant.business_address],
              ["Registered address", applicant.registered_address || "—"],
            ]}
          />
        </Section>
        <Guarantors guarantors={loan.guarantors} />
      </div>

      <Statements statements={loan.statements} />

      <div className="grid gap-5 @4xl:grid-cols-2">
        <NextOfKin nextOfKin={loan.next_of_kin} />
        <Documents loan={loan} />
      </div>

      <Collateral collaterals={loan.collaterals} guarantors={loan.guarantors} amount={loan.amount} />
    </div>
  )
}
