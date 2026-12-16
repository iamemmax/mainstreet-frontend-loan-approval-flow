"use client"

import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { Avatar, Row, Section, TextLink } from "../../detail/ui"
import { workTypeLabel } from "../../loan-application/work-type-label"
import { nameOf } from "../format"
import { RecentActivity } from "./activity-tab"
import { ApplicantResponse } from "./applicant-response"
import { LoanRequest } from "./loan-request"
import { StageHistory } from "./stage-history"
import type { LoanTab } from "./tabs"

/** The applicant's answer to the loan offer once it's sent, the loan request, who the applicant is, how it has moved between stages, and recent activity. */
export function OverviewTab({ loan, onOpenTab }: { loan: LoanDetail; onOpenTab: (tab: LoanTab) => void }) {
  const applicant = loan.loan_applicant

  return (
    <div className="space-y-5">
      <ApplicantResponse loan={loan} />
      <LoanRequest loan={loan} />

      <div className="grid gap-5 @2xl:grid-cols-2">
        <Section
          title="Applicant at a glance"
          action={<TextLink onClick={() => onOpenTab("parties")}>Full profile</TextLink>}
          flush
        >
          <div className="flex items-center gap-3 px-6 pt-5 pb-4">
            <Avatar name={nameOf(applicant)} className="size-11 rounded-xl" />
            <div className="min-w-0">
              <div className="font-semibold">{nameOf(applicant)}</div>
              <div className="line-clamp-2 text-[13px] text-muted-foreground">
                {applicant.type_of_work.name}, {applicant.sector.name}
              </div>
            </div>
          </div>
          <dl className="divide-y border-t text-sm">
            <Row label={workTypeLabel(applicant.sector.name)}>{applicant.type_of_work.name}</Row>
            <Row label="Years in operation">{applicant.years_in_operation}</Row>
            <Row label="State">{applicant.state}</Row>
          </dl>
        </Section>

        <StageHistory loan={loan} />
      </div>

      <RecentActivity id={loan.id} onViewAll={() => onOpenTab("activity")} />
    </div>
  )
}
