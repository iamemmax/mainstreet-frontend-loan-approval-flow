"use client"

import type { ReactNode } from "react"
import { MoneyText } from "@/components/shared/money-text"
import { LOAN_PRODUCT_CATEGORY_LABELS } from "@/features/api/schemas/loan-products/loan-products.schema"
import { LOAN_STAGE_LABELS } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatDate } from "@/lib/format/date"
import { nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { useLoanRoute } from "../../../../hooks/use-loan-route"
import { workTypeLabel } from "../../../loan-application/work-type-label"
import { Masked, nameOf, titleCase } from "../../format"

/** One label and value in a particulars grid. `wide` spans the whole row, for long text such as an address. */
export function Particular({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={cn("min-w-0", wide && "col-span-full")}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium break-words">{children || "—"}</dd>
    </div>
  )
}

/** The grid the particulars sit in: two columns, three on a wide sheet. */
export const PARTICULARS_GRID = "grid gap-x-6 gap-y-4 @lg:grid-cols-2 @3xl:grid-cols-3"

/**
 * The head of the bank's CAM sheet: who the applicant is, how to reach them, their account and business, and what
 * they asked for. Read from the application, so it's the same for everyone and never typed in here.
 */
export function ApplicantParticulars({ loan }: { loan: LoanDetail }) {
  const applicant = loan.loan_applicant
  const { category } = useLoanRoute(loan)
  return (
    <dl className={PARTICULARS_GRID}>
      <Particular label="Applicant">{titleCase(nameOf(applicant))}</Particular>
      <Particular label="Phone">{applicant.phone}</Particular>
      <Particular label="Email">{applicant.email}</Particular>
      <Particular label="BVN">
        <Masked value={applicant.bvn} />
      </Particular>
      <Particular label="Account name">{applicant.account_name}</Particular>
      <Particular label="Account number">{applicant.account_number}</Particular>
      <Particular label="Sector">{applicant.sector.name}</Particular>
      <Particular label={workTypeLabel(applicant.sector.name)}>{applicant.type_of_work.name}</Particular>
      <Particular label="Loan type">{category ? LOAN_PRODUCT_CATEGORY_LABELS[category] : ""}</Particular>
      <Particular label="Stage">{LOAN_STAGE_LABELS[loan.stage]}</Particular>
      <Particular label="Branch">{loan.branch.name}</Particular>
      <Particular label="Relationship officer">{titleCase(nameOf(loan.relationship_officer))}</Particular>
      <Particular label="Amount requested">
        <MoneyText value={nairaToKobo(Number(loan.amount))} />
      </Particular>
      <Particular label="Tenor">{loan.tenor_months} months</Particular>
      <Particular label="Applied">{formatDate(loan.created_at, "d MMM yyyy")}</Particular>
      <Particular label="Business address" wide>
        {applicant.business_address}
      </Particular>
      <Particular label="Loan purpose" wide>
        {loan.purpose}
      </Particular>
    </dl>
  )
}
