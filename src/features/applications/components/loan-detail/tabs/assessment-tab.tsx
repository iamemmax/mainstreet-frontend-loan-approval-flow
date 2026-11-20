"use client"

import { Save } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { ErrorState } from "@/components/shared/empty-state"
import { usePinConfirm } from "@/components/shared/pin-confirm"
import { RiskBadge } from "@/components/shared/status-badge"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useLoanAssessment } from "@/features/api/loans/loan-assessment"
import { useLoanCreditReport } from "@/features/api/loans/loan-credit-report"
import { useSaveLoanAssessment } from "@/features/api/loans/save-loan-assessment"
import type { LoanAssessment, LoanCreditReport } from "@/features/api/types/loans/loan-review.types"
import type { LoanDetail } from "@/features/api/types/loans/loans.types"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { useLoanAccess } from "../../../hooks/use-loan-access"
import { useLoanVerification } from "../../../hooks/use-loan-verification"
import { summariseCreditHistory } from "../../../utils/credit-history"
import { RECOMMENDATIONS } from "../../detail/constants"
import { Scorecard } from "../../detail/tabs/assessment/scorecard"
import { AffordabilityCard, type AffordabilityInputs } from "./assessment/affordability-card"
import { AssessmentFigures } from "./assessment/assessment-figures"
import { RecommendationCard, type Recommendation } from "./assessment/recommendation-card"
import { asInput, assessmentFigures, statementIncomeOf } from "./assessment/use-assessment-figures"

/** The credit assessment, laid out like the workflow page's. Loads what's saved, then the form or the result. */
export function AssessmentTab({ loan }: { loan: LoanDetail }) {
  const assessment = useLoanAssessment(loan.id)
  const report = useLoanCreditReport(loan)
  const error = assessment.error ?? report.error
  if (error) {
    return (
      <Card>
        <ErrorState
          error={error}
          onRetry={() => void Promise.all([assessment.refetch(), report.refetch()])}
          title="Couldn't load the assessment"
        />
      </Card>
    )
  }
  if (assessment.isPending || report.isPending) return <Skeleton className="h-96 w-full rounded-2xl" />
  // Keyed on what's saved, so the form starts again from it after a save.
  return (
    <AssessmentBody
      key={assessment.data?.updated_at ?? "new"}
      loan={loan}
      assessment={assessment.data ?? null}
      report={report.data ?? null}
    />
  )
}

/** The inputs to start from: what's saved, else the statements' income and the credit report's repayments. */
function startingInputs(loan: LoanDetail, assessment: LoanAssessment, bureauMonthly: number | null) {
  if (assessment) {
    return {
      income: asInput(assessment.monthly_income),
      expenses: asInput(assessment.monthly_expenses),
      existing: asInput(assessment.existing_repayments) || "0",
    }
  }
  return { income: asInput(statementIncomeOf(loan)), expenses: "", existing: asInput(bureauMonthly) || "0" }
}

/** Score, affordability, scorecard and recommendation. Only the credit analyst at assessment can change them. */
function AssessmentBody({
  loan,
  assessment,
  report,
}: {
  loan: LoanDetail
  assessment: LoanAssessment
  report: LoanCreditReport
}) {
  const { canAssess } = useLoanAccess(loan)
  const { results } = useLoanVerification(loan)
  const {
    authState: { user },
  } = useAuth()
  const pin = usePinConfirm()
  const { mutateAsync: save, isPending: isSaving } = useSaveLoanAssessment()
  const bureauMonthly = report ? summariseCreditHistory(report).monthly : null
  const [inputs, setInputs] = useState<AffordabilityInputs>(() => startingInputs(loan, assessment, bureauMonthly))
  const [recommendation, setRecommendation] = useState<Recommendation | "">(assessment?.recommendation ?? "")
  const [notes, setNotes] = useState(assessment?.notes ?? "")
  const { amounts, result, headroom } = assessmentFigures(loan, inputs, results)

  const isDirty =
    !assessment ||
    amounts.income !== assessment.monthly_income ||
    amounts.expenses !== assessment.monthly_expenses ||
    amounts.existing !== assessment.existing_repayments ||
    recommendation !== (assessment.recommendation ?? "") ||
    notes.trim() !== assessment.notes
  const isReady = Boolean(inputs.income && inputs.expenses && recommendation) && notes.trim().length >= 10

  const confirmSave = () => {
    if (!recommendation) return
    pin.confirm({
      title: "Save assessment",
      icon: Save,
      description: "Approvers see this assessment and your recommendation.",
      facts: [
        { label: "Application", value: <span className="font-mono">{loan.reference}</span> },
        { label: "Recommendation", value: RECOMMENDATIONS.find((option) => option.value === recommendation)?.label },
        { label: "Risk", value: <RiskBadge rating={result.riskRating} /> },
      ],
      confirmLabel: "Save assessment",
      run: async (code) => {
        await save({
          loan_id: loan.id,
          stage: loan.stage,
          status: loan.status,
          pin: code,
          author_name: user ? `${user.first_name} ${user.last_name}`.trim() : "",
          monthly_income: amounts.income,
          monthly_expenses: amounts.expenses,
          existing_repayments: amounts.existing,
          recommendation,
          notes: notes.trim(),
        })
        toast.success("Assessment saved")
      },
    })
  }

  return (
    <div className="space-y-5">
      <AssessmentFigures result={result} headroom={headroom} />
      <div className="grid gap-5 @4xl:grid-cols-2">
        <AffordabilityCard
          inputs={inputs}
          onChange={setInputs}
          canEdit={canAssess}
          isSme={loan.loan_product.code.startsWith("SME")}
          kobo={amounts}
          statementIncome={statementIncomeOf(loan)}
          bureauMonthly={bureauMonthly}
        />
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Scorecard</CardTitle>
            <CardDescription>How the score was reached</CardDescription>
            <CardAction>
              <span className="tabular text-sm text-muted-foreground">
                500 <span className="mx-1">→</span>
                <span className="font-semibold text-foreground">{result.score}</span>
              </span>
            </CardAction>
          </CardHeader>
          <CardContent>
            <Scorecard factors={result.factors} />
          </CardContent>
        </Card>
      </div>
      <RecommendationCard
        assessment={assessment}
        canEdit={canAssess}
        recommendation={recommendation}
        onRecommendation={setRecommendation}
        notes={notes}
        onNotes={setNotes}
        isDirty={isDirty}
        isReady={isReady}
        isSaving={isSaving}
        onSave={confirmSave}
      />
    </div>
  )
}
