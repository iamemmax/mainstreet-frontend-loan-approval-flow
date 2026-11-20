"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatNaira, formatPercent } from "@/lib/format/money"
import { DTI_LIMIT } from "../../../../utils/scorecard"
import { Affordability } from "../../../detail/tabs/assessment/affordability"
import { NairaField } from "../../../detail/tabs/assessment/naira-field"

/** The analyst's three inputs, as typed naira, and what the figures suggest for each. */
export interface AffordabilityInputs {
  income: string
  expenses: string
  existing: string
}

interface AffordabilityCardProps {
  inputs: AffordabilityInputs
  onChange: (inputs: AffordabilityInputs) => void
  /** The analyst edits the inputs; everyone else reads the worked-out figures. */
  canEdit: boolean
  isSme: boolean
  /** Kobo a month, as typed. */
  kobo: { income: number; expenses: number; existing: number; repayment: number }
  /** Kobo a month from the statements' average credits, to guide the income; null without a read statement. */
  statementIncome: number | null
  /** Kobo a month from the credit report; null before it's pulled. */
  bureauMonthly: number | null
}

/** Whether the borrower can afford the loan: the inputs for the analyst, then how it's worked out. */
export function AffordabilityCard({
  inputs,
  onChange,
  canEdit,
  isSme,
  kobo,
  statementIncome,
  bureauMonthly,
}: AffordabilityCardProps) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Can they afford it?</CardTitle>
        <CardDescription>
          All loan repayments together should take no more than {formatPercent(DTI_LIMIT, 0)} of the money left after
          living costs.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {canEdit && (
          <div className="grid gap-4 sm:grid-cols-2">
            <NairaField
              label={isSme ? "Net business income a month" : "Monthly take-home pay"}
              value={inputs.income}
              onChange={(income) => onChange({ ...inputs, income })}
              hint={
                statementIncome !== null
                  ? `Statements average ${formatNaira(statementIncome)} in a month`
                  : "From payslips or statements"
              }
            />
            <NairaField
              label="Monthly living costs"
              value={inputs.expenses}
              onChange={(expenses) => onChange({ ...inputs, expenses })}
              hint={isSme ? "Operating costs not already in cash flow" : "Rent, transport, food, dependants"}
            />
            <NairaField
              label="Other loan repayments"
              value={inputs.existing}
              onChange={(existing) => onChange({ ...inputs, existing })}
              hint={
                bureauMonthly !== null
                  ? `Credit history shows ${formatNaira(bureauMonthly)} a month`
                  : "Monthly, from the bureau reports"
              }
            />
          </div>
        )}
        <Affordability
          income={kobo.income}
          expenses={kobo.expenses}
          existing={kobo.existing}
          repayment={kobo.repayment}
          business={isSme}
        />
      </CardContent>
    </Card>
  )
}
