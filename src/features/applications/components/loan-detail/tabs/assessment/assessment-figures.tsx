"use client"

import { MoneyText } from "@/components/shared/money-text"
import { RiskBadge } from "@/components/shared/status-badge"
import { Card } from "@/components/ui/card"
import type { Affordability, CreditScore } from "@/features/api/types/loans/loan-assessment.types"
import { nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { DtiMeter } from "../../../detail/tabs/assessment/dti-meter"
import { riskRatingOf } from "./risk"

/** The three numbers an approver reads first: the score, repayments against income, and how much room is left. */
export function AssessmentFigures({ score, affordability }: { score: CreditScore; affordability: Affordability }) {
  const ratio = affordability.repayment_ratio_percent === null ? null : Number(affordability.repayment_ratio_percent)
  const limit = Number(affordability.repayment_limit_percent)
  const spare = nairaToKobo(Number(affordability.spare_before_limit))
  const isOver = !affordability.is_affordable
  return (
    <Card className="gap-0 py-0">
      <dl className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 [&>div]:border-border/70 [&>div]:px-6 [&>div]:py-5 @3xl:[&>div:not(:last-child)]:border-r @max-3xl:[&>div]:border-b @lg:@max-3xl:[&>div:nth-child(odd)]:border-r">
        <div>
          <dt className="text-[13px] text-muted-foreground">Credit score</dt>
          <dd className="mt-1.5 flex items-center gap-3">
            <span className="tabular text-[1.75rem] leading-none font-bold">{score.credit_score}</span>
            <RiskBadge rating={riskRatingOf(score.risk_band)} />
          </dd>
          <dd className="mt-2 text-xs text-muted-foreground">
            Out of {score.max_score} · base {score.base_score}
          </dd>
        </div>
        <div>
          <dt className="text-[13px] text-muted-foreground">Repayments vs income</dt>
          <dd className={cn("tabular mt-1.5 text-[1.75rem] leading-none font-bold", isOver && "text-destructive")}>
            {ratio === null ? "—" : `${Math.round(ratio)}%`}
          </dd>
          <dd className="mt-3">
            <DtiMeter dti={ratio === null ? null : ratio / 100} limit={limit / 100} />
          </dd>
        </div>
        <div>
          <dt className="text-[13px] text-muted-foreground">Spare before the limit</dt>
          <dd
            className={cn(
              "tabular mt-1.5 text-[1.75rem] leading-none font-bold",
              spare < 0 ? "text-destructive" : "text-success",
            )}
          >
            <MoneyText value={Math.abs(spare)} format="compact" />
            {spare < 0 && <span className="ml-1 text-sm font-semibold">over</span>}
          </dd>
          <dd className="mt-2 text-xs text-muted-foreground">
            {spare < 0 ? `A month over the ${Math.round(limit)}% limit` : "A month more it could repay"}
          </dd>
        </div>
      </dl>
    </Card>
  )
}
