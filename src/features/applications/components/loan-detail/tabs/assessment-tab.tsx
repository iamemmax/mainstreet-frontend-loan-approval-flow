"use client"

import { FileSearch } from "lucide-react"
import { EmptyState, ErrorState } from "@/components/shared/empty-state"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useLoanAssessment } from "@/features/api/loans/loan-assessment"
import type { CreditScore } from "@/features/api/types/loans/loan-assessment.types"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { formatDateTime } from "@/lib/format/date"
import { useLoanAccess } from "../../../hooks/use-loan-access"
import { Scorecard } from "../../detail/tabs/assessment/scorecard"
import { AffordabilityCard } from "./assessment/affordability-card"
import { AssessmentFigures } from "./assessment/assessment-figures"
import { RecommendationCard } from "./assessment/recommendation-card"

/** How the score was reached: the base, then each factor's points and why. */
function ScorecardCard({ score }: { score: CreditScore }) {
  const statements = score.statement_ids.length
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Scorecard</CardTitle>
        <CardDescription>
          From {statements} bank statement{statements === 1 ? "" : "s"} · analysed {formatDateTime(score.analysed_at)}
        </CardDescription>
        <CardAction>
          <span className="tabular text-sm text-muted-foreground">
            {score.base_score} <span className="mx-1">→</span>
            <span className="font-semibold text-foreground">{score.credit_score}</span>
          </span>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Scorecard
          factors={score.scorecard.map((factor) => ({
            label: factor.factor_label,
            points: factor.points,
            detail: factor.note,
          }))}
        />
      </CardContent>
    </Card>
  )
}

/**
 * The credit assessment from GET /loans/{id}/assessment/: the score, affordability and scorecard the bank works out
 * from the analysed statements, then the credit analyst's recommendation.
 */
export function AssessmentTab({ loan }: { loan: LoanDetail }) {
  const { data: assessment, error, isPending, refetch } = useLoanAssessment(loan.id)
  const { canAssess } = useLoanAccess(loan)

  if (error) {
    return (
      <Card>
        <ErrorState error={error} onRetry={() => void refetch()} title="Couldn't load the assessment" />
      </Card>
    )
  }
  if (isPending) return <Skeleton className="h-96 w-full rounded-2xl" />

  const { credit_score: score, affordability } = assessment
  return (
    <div className="space-y-5">
      {score && affordability ? (
        <>
          <AssessmentFigures score={score} affordability={affordability} />
          <div className="grid gap-5 @4xl:grid-cols-2">
            <AffordabilityCard affordability={affordability} />
            <ScorecardCard score={score} />
          </div>
        </>
      ) : (
        <Card>
          <EmptyState
            icon={<FileSearch aria-hidden />}
            title="Statements not analysed yet"
            description="The credit score and affordability appear here once the bank statements have been analysed."
          />
        </Card>
      )}
      <RecommendationCard loanId={loan.id} recommendation={assessment.recommendation} canEdit={canAssess} />
    </div>
  )
}
