"use client"

import { useState, type ReactNode } from "react"
import { FileSpreadsheet, Gauge, ReceiptText } from "lucide-react"
import { ErrorState } from "@/components/shared/empty-state"
import { SegmentedControl } from "@/components/shared/segmented-control"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAppraisalAnalysis } from "@/features/api/loans/appraisal-analysis"
import { useLoanRecommendation } from "@/features/api/loans/loan-recommendation"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { formatDateTime } from "@/lib/format/date"
import { useLoanAccess } from "../../../hooks/use-loan-access"
import { RecommendationCard } from "./assessment/recommendation-card"
import { AppraisalFiguresList } from "./credit-analysis/appraisal-section"
import { CreditAnalysis } from "./credit-analysis/credit-analysis"
import { KeyRatios } from "./credit-analysis/key-ratios"
import { seesCreditAnalysis } from "./tabs"
import { StatementTransactions } from "./transactions/statement-transactions"

/** The views of Assessment: the result at a glance, the whole appraisal sheet, or the statements' transactions. */
type AssessmentView = "summary" | "appraisal" | "transactions"

const VIEW_OPTIONS: { value: AssessmentView; label: ReactNode }[] = [
  {
    value: "summary",
    label: (
      <>
        <Gauge aria-hidden /> Summary
      </>
    ),
  },
  {
    value: "appraisal",
    label: (
      <>
        <FileSpreadsheet aria-hidden /> Appraisal sheet
      </>
    ),
  },
  {
    value: "transactions",
    label: (
      <>
        <ReceiptText aria-hidden /> Transactions
      </>
    ),
  },
]

/** Draws the view picked. */
function AssessmentViewBody({ view, loan }: { view: AssessmentView; loan: LoanDetail }) {
  if (view === "appraisal") return <CreditAnalysis loan={loan} />
  if (view === "transactions") return <StatementTransactions loan={loan} />
  return <SummaryView loan={loan} />
}

/**
 * Assessment. Everyone with it sees the appraisal's result and the analyst's recommendation; the credit analyst and
 * the MCC can also open the whole appraisal sheet, which the analyst fills in, and the statements' transactions.
 */
export function AssessmentTab({ loan }: { loan: LoanDetail }) {
  const {
    authState: { user },
  } = useAuth()
  const [view, setView] = useState<AssessmentView>("summary")
  if (!seesCreditAnalysis(loan, user?.role)) return <SummaryView loan={loan} />
  return (
    <div className="space-y-5">
      <SegmentedControl
        options={VIEW_OPTIONS}
        value={view}
        onChange={setView}
        aria-label="Assessment view"
        variant="track"
      />
      <AssessmentViewBody view={view} loan={loan} />
    </div>
  )
}

/** The appraisal's result: each credit parameter against its threshold, the figures, then the recommendation. */
function SummaryView({ loan }: { loan: LoanDetail }) {
  const { data: analysis, error, isPending, refetch } = useAppraisalAnalysis(loan.id)

  if (error) {
    return (
      <Card>
        <ErrorState error={error} onRetry={() => void refetch()} title="Couldn't load the appraisal" />
      </Card>
    )
  }
  if (isPending) return <Skeleton className="h-96 w-full rounded-2xl" />

  return (
    <div className="space-y-5">
      <KeyRatios assessment={analysis.assessment} />
      <Card>
        <CardHeader className="border-b">
          <CardTitle>Appraisal figures</CardTitle>
          <CardDescription>
            {analysis.calculated_at
              ? `Worked out ${formatDateTime(analysis.calculated_at)}`
              : "Worked out from what's entered so far"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AppraisalFiguresList figures={analysis.calculated} />
        </CardContent>
      </Card>
      <Recommendation loan={loan} />
    </div>
  )
}

/** The analyst's recommendation: a form for the analyst at their stage, the saved one for everyone else. */
function Recommendation({ loan }: { loan: LoanDetail }) {
  const { data: recommendation, error, isPending, refetch } = useLoanRecommendation(loan.id)
  const { canAssess } = useLoanAccess(loan)
  if (error) {
    return (
      <Card>
        <ErrorState error={error} onRetry={() => void refetch()} title="Couldn't load the recommendation" />
      </Card>
    )
  }
  if (isPending) return <Skeleton className="h-48 w-full rounded-2xl" />
  return <RecommendationCard loanId={loan.id} recommendation={recommendation} canEdit={canAssess} />
}
