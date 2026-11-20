"use client"

import { MoneyText } from "@/components/shared/money-text"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatDate, formatRelative } from "@/lib/format/date"
import { nairaToKobo } from "@/lib/format/money"
import { Avatar, Facts, GroupLabel, Row, Section, TextLink } from "../../detail/ui"
import { workTypeLabel } from "../../loan-application/work-type-label"
import { flatRepayment } from "../../loans/repayment"
import { nameOf } from "../format"
import { RecentActivity } from "./activity-tab"
import { StageHistory } from "./stage-history"
import type { LoanTab } from "./tabs"

/** The loan request, who the applicant is, recent activity and how it has moved between stages. */
export function OverviewTab({ loan, onOpenTab }: { loan: LoanDetail; onOpenTab: (tab: LoanTab) => void }) {
  const applicant = loan.loan_applicant
  const repayment = flatRepayment(loan.amount, loan.tenor_months, loan.interest_rate)

  return (
    <div className="space-y-5">
      <Section title="Loan request">
        <div className="space-y-6">
          <div className="rounded-xl bg-muted/50 px-4 py-3">
            <div className="text-[13px] text-muted-foreground">Loan Purpose</div>
            <p className="mt-0.5 text-[15px] font-medium">{loan.purpose}</p>
          </div>
          <div className="grid gap-8 @4xl:grid-cols-2 @4xl:divide-x @4xl:[&>div+div]:pl-8">
            <div>
              <GroupLabel>Request</GroupLabel>
              <Facts
                cols={3}
                items={[
                  ["Product", loan.loan_product.name],
                  ["Monthly rate", `${Number(loan.interest_rate).toFixed(2)}% flat`],
                  ["Amount", <MoneyText key="amount" value={nairaToKobo(Number(loan.amount))} />],
                  ["Tenor", `${loan.tenor_months} months`],
                  ["Monthly repayment", <MoneyText key="monthly" value={repayment.monthly} />],
                  ["Total repayable", <MoneyText key="total" value={repayment.total} />],
                ]}
              />
            </div>
            <div>
              <GroupLabel>Origination</GroupLabel>
              <Facts
                cols={3}
                items={[
                  ["Branch", loan.branch.name],
                  ["Channel", "Branch"],
                  ["Relationship officer", nameOf(loan.relationship_officer)],
                  // The API has no agents yet, so every application comes direct.
                  ["Referring agent", "Direct"],
                  ["Submitted", formatDate(loan.created_at)],
                  ["Last updated", formatRelative(loan.updated_at)],
                ]}
              />
            </div>
          </div>
        </div>
      </Section>

      <div className="grid gap-5 @4xl:grid-cols-2">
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

        <RecentActivity id={loan.id} onViewAll={() => onOpenTab("activity")} />
      </div>

      <StageHistory loan={loan} />
    </div>
  )
}
