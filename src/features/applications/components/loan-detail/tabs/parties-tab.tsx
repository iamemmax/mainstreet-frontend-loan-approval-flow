"use client"

import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { Collateral } from "./parties/collateral"
import { Documents } from "./parties/files"
import { Guarantors } from "./parties/people"
import { ProfileCard } from "./parties/profile-card"
import { StatementsCard } from "./parties/statements"
import { WorkCard } from "./parties/work-card"

/**
 * Everyone and everything on the application, laid out like the workflow page's "Applicant & parties": the
 * applicant, their work beside the guarantors, statements, documents, then collateral.
 */
export function PartiesTab({ loan }: { loan: LoanDetail }) {
  const applicant = loan.loan_applicant
  return (
    <div className="space-y-5">
      <ProfileCard applicant={applicant} />

      {/*
        Work sits beside the guarantors. Both columns stretch to the taller one, so their bottom edges line up.
      */}
      <div className="grid gap-5 @4xl:grid-cols-2">
        <div className="flex flex-col gap-5 [&>*:last-child]:flex-1">
          <WorkCard applicant={applicant} />
        </div>
        <div className="flex flex-col [&>*]:flex-1">
          <Guarantors guarantors={loan.guarantors} />
        </div>
      </div>

      <StatementsCard loan={loan} />
      <Documents loan={loan} />

      <Collateral collaterals={loan.collaterals} guarantors={loan.guarantors} amount={loan.amount} />
    </div>
  )
}
