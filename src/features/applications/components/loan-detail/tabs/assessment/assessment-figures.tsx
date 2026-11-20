"use client"

import { MoneyText } from "@/components/shared/money-text"
import { RiskBadge } from "@/components/shared/status-badge"
import { Card } from "@/components/ui/card"
import { formatPercent } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { DTI_LIMIT, type ScoreResult } from "../../../../utils/scorecard"
import { DtiMeter } from "../../../detail/tabs/assessment/dti-meter"

/** The three numbers an approver reads first: the score, repayments against income, and how much room is left. */
export function AssessmentFigures({ result, headroom }: { result: ScoreResult; headroom: number }) {
  const isOver = result.dti !== null && result.dti > DTI_LIMIT
  return (
    <Card className="gap-0 py-0">
      <dl className="grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 [&>div]:border-border/70 [&>div]:px-6 [&>div]:py-5 @3xl:[&>div:not(:last-child)]:border-r @max-3xl:[&>div]:border-b @lg:@max-3xl:[&>div:nth-child(odd)]:border-r">
        <div>
          <dt className="text-[13px] text-muted-foreground">Credit score</dt>
          <dd className="mt-1.5 flex items-center gap-3">
            <span className="tabular text-[1.75rem] leading-none font-bold">{result.score}</span>
            <RiskBadge rating={result.riskRating} />
          </dd>
          <dd className="mt-2 text-xs text-muted-foreground">Out of 1000 · base 500</dd>
        </div>
        <div>
          <dt className="text-[13px] text-muted-foreground">Repayments vs income</dt>
          <dd className={cn("tabular mt-1.5 text-[1.75rem] leading-none font-bold", isOver && "text-destructive")}>
            {result.dti === null ? "—" : formatPercent(result.dti, 0)}
          </dd>
          <dd className="mt-3">
            <DtiMeter dti={result.dti} />
          </dd>
        </div>
        <div>
          <dt className="text-[13px] text-muted-foreground">Spare before the limit</dt>
          <dd
            className={cn(
              "tabular mt-1.5 text-[1.75rem] leading-none font-bold",
              headroom < 0 ? "text-destructive" : "text-success",
            )}
          >
            <MoneyText value={Math.abs(headroom)} format="compact" />
            {headroom < 0 && <span className="ml-1 text-sm font-semibold">over</span>}
          </dd>
          <dd className="mt-2 text-xs text-muted-foreground">
            {headroom < 0 ? `A month over the ${formatPercent(DTI_LIMIT, 0)} limit` : "A month more it could repay"}
          </dd>
        </div>
      </dl>
    </Card>
  )
}
