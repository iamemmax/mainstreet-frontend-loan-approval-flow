"use client"

import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { Collateral } from "./parties/collateral"
import { Documents, Statements } from "./parties/files"
import { Guarantors, NextOfKin } from "./parties/people"
import { ProfileCard } from "./parties/profile-card"
import { WorkCard } from "./parties/work-card"

/**
 * Everyone and everything on the application, laid out like the workflow page's "Applicant & parties": the
 * applicant, their work and next of kin beside the guarantors, statements, documents, then collateral.
 */
export function PartiesTab({ loan }: { loan: LoanDetail }) {
  const applicant = loan.loan_applicant
  return (
    <div className="space-y-5">
      <ProfileCard applicant={applicant} />

      {/*
        Work and next of kin stack beside the guarantors. Both columns stretch to the taller one and the last card in
        each fills what's left, so their bottom edges line up.
      */}
      <div className="grid gap-5 @4xl:grid-cols-2">
        <div className="flex flex-col gap-5 [&>*:last-child]:flex-1">
          <WorkCard applicant={applicant} />
          <NextOfKin nextOfKin={loan.next_of_kin} />
        </div>
        <div className="flex flex-col [&>*]:flex-1">
          <Guarantors guarantors={loan.guarantors} />
        </div>
      </div>

      <Statements statements={loan.statements} />
      <Documents loan={loan} />

      <Collateral collaterals={loan.collaterals} guarantors={loan.guarantors} amount={loan.amount} />
    </div>
  )
}
