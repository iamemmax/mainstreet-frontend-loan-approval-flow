"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Lock, Save } from "lucide-react"
import { FormProvider, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { ErrorState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAppraisalAnalysis } from "@/features/api/loans/appraisal-analysis"
import { useSaveAppraisalAnalysis } from "@/features/api/loans/save-appraisal-analysis"
import type { AppraisalAnalysis } from "@/features/api/types/loans/appraisal-analysis.types"
import type { LoanDetail, LoanStage } from "@/features/api/types/loans/loans.types"
import { formatRelative } from "@/lib/format/date"
import { useLoanAccess } from "../../../../hooks/use-loan-access"
import { useSupervisorAssessed } from "../../../../hooks/use-supervisor-assessed"
import { appraisalAssessment } from "../../../../utils/appraisal-assessment"
import { appraisalFigures } from "../../../../utils/appraisal-figures"
import { amountOf } from "../../../../utils/credit-analysis"
import { AnalystComments, assessorCommentsTitle } from "./analyst-comments"
import { AppraisalSection } from "./appraisal-section"
import { CounterOfferPrompt, type RecommendedTerms } from "./counter-offer-prompt"
import { BankTurnover } from "./bank-turnover"
import { EditableContext } from "./fields"
import { appraisalBodyFrom, appraisalFormValues } from "./form-values"
import { HistoryTable } from "./history-table"
import { KeyRatios } from "./key-ratios"
import { ApplicantParticulars } from "./particulars"
import { appraisalFormSchema, type AppraisalFormValues } from "./schema"
import { SecurityTable } from "./security-table"
import { SheetSection } from "./sheet-section"
import { SignOffs } from "./sign-offs"
import { VerifiedGuarantors } from "./verified-guarantors"

/**
 * The appraisal sheet (the bank's CAM), from GET /loans/{id}/appraisal-analysis/: credit history here and elsewhere,
 * bank turnover, collateral and the appraisal inputs, the guarantors and the analyst's comments, with the figures and credit parameters the system works out.
 * The credit analyst fills it in while the application is with them; the MCC read it.
 */
export function CreditAnalysis({ loan }: { loan: LoanDetail }) {
  const { data: analysis, error, isPending, refetch } = useAppraisalAnalysis(loan.id)
  if (error) {
    return (
      <Card>
        <ErrorState error={error} onRetry={() => void refetch()} title="Couldn't load the appraisal" />
      </Card>
    )
  }
  if (isPending) return <Skeleton className="h-160 w-full rounded-2xl" />
  // Remounted when a save or a statement rebuild comes back, so the form starts from what's stored.
  const version = `${analysis.calculated_at ?? "new"}-${analysis.bank_turnovers[0]?.id ?? "none"}`
  return <AppraisalForm key={version} loan={loan} analysis={analysis} />
}

/** The sheet itself, with the analyst's save bar. */
function AppraisalForm({ loan, analysis }: { loan: LoanDetail; analysis: AppraisalAnalysis }) {
  const { canAssess } = useLoanAccess(loan)
  // A small retail loan skips the analyst: the branch supervisor assesses it and signs it off to MCC.
  const assessorStage: LoanStage = useSupervisorAssessed(loan) ? "HEAD_RETAIL" : "CREDIT_ANALYST"
  const loaded = appraisalFormValues(analysis)
  const form = useForm<AppraisalFormValues>({ resolver: zodResolver(appraisalFormSchema), defaultValues: loaded })
  const save = useSaveAppraisalAnalysis()
  const isDirty = form.formState.isDirty
  const activeTurnover = analysis.bank_turnovers.find((version) => version.is_active)
  const statementTurnover = analysis.bank_turnovers.find((version) => version.source === "STATEMENT_ANALYSIS")
  const values = useWatch({ control: form.control }) as AppraisalFormValues
  // For the analyst, the figures follow what's typed (and the terms it starts from); the API's saved ones otherwise.
  const isLive = canAssess && (isDirty || !analysis.saved)
  const sources = { ...values, turnoverMonths: analysis.turnover_months }
  const figures = isLive ? appraisalFigures(sources) : analysis.calculated
  const assessment = isLive ? appraisalAssessment(sources, figures, analysis.assessment.note) : analysis.assessment

  const onSubmit = (values: AppraisalFormValues) => {
    const body = appraisalBodyFrom(values, loaded, !analysis.saved)
    save.mutate({ id: loan.id, body }, { onSuccess: () => toast.success("Appraisal saved") })
  }

  return (
    <EditableContext.Provider value={canAssess}>
      <FormProvider {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <KeyRatios assessment={assessment} />
          <SheetSection title="Applicant and loan" description="From the application, as booked">
            <ApplicantParticulars loan={loan} />
          </SheetSection>
          <SheetSection
            title="Credit history with Mainstreet"
            description="Loans the applicant has had with the bank. Shown for the record, not used in the figures."
          >
            <HistoryTable kind="internal" />
          </SheetSection>
          <SheetSection
            title="External borrowing history"
            description="Loans with other banks and lenders. Enter each one by hand, from what the applicant declares and their statements show."
          >
            <HistoryTable kind="external" />
          </SheetSection>
          <SheetSection
            title="Bank turnover"
            description="Business credits into each account over the six months before applying. Leave out loan disbursements, transfers between their own accounts, reversals, refunds and capital injections."
          >
            <BankTurnover
              loanId={loan.id}
              months={analysis.turnover_months}
              active={activeTurnover}
              fromStatements={statementTurnover}
            />
          </SheetSection>
          <SheetSection
            title="Security and collateral"
            description="At forced-sale value, with where each item is and each vehicle's particulars"
          >
            <SecurityTable collaterals={analysis.collaterals} />
          </SheetSection>
          <SheetSection
            title="Appraisal and parameters"
            description="Enter the figures on the left; the summary on the right is worked out as you type"
          >
            <div className="space-y-5">
              <AppraisalSection figures={figures} assessment={assessment} isDirty={isDirty} />
              <CounterOfferPrompt loan={loan} terms={recommendedTerms(values)} />
            </div>
          </SheetSection>
          <SheetSection
            title="Guarantors"
            description="Each guarantor's details, and whether their BVN passed the identity check"
          >
            <VerifiedGuarantors loan={loan} />
          </SheetSection>
          <SheetSection title={assessorCommentsTitle(assessorStage)}>
            <AnalystComments loan={loan} assessorStage={assessorStage} />
          </SheetSection>
          <SheetSection
            title="Sign-offs"
            description="Each desk's recommendation, from what happened on the application"
          >
            <SignOffs
              loan={loan}
              recommendedAmount={amountOf(values.appraisal?.recommended_amount ?? "")}
              assessorStage={assessorStage}
            />
          </SheetSection>
          <SaveBar canEdit={canAssess} analysis={analysis} isDirty={isDirty} isPending={save.isPending} />
        </form>
      </FormProvider>
    </EditableContext.Provider>
  )
}

/** The recommended amount, rate and tenor as typed on the sheet. */
function recommendedTerms(values: AppraisalFormValues): RecommendedTerms {
  return {
    amount: values.appraisal?.recommended_amount ?? "",
    interest_rate: values.appraisal?.interest_rate ?? "",
    tenor_months: values.appraisal?.tenor_months ?? "",
  }
}

/** When the appraisal was last saved, and by whom. */
function lastSavedLine(analysis: AppraisalAnalysis): string {
  const saved = analysis.appraisal
  if (!analysis.saved || !saved) return "Not saved yet"
  const who = saved.updated_by ? ` by ${saved.updated_by.first_name} ${saved.updated_by.last_name}`.trimEnd() : ""
  return `Saved ${formatRelative(saved.updated_at)}${who}`
}

/** The bar along the bottom: when it was last saved, and Save for the analyst; why it's read-only for everyone else. */
function SaveBar({
  canEdit,
  analysis,
  isDirty,
  isPending,
}: {
  canEdit: boolean
  analysis: AppraisalAnalysis
  isDirty: boolean
  isPending: boolean
}) {
  const lastSaved = lastSavedLine(analysis)
  if (!canEdit) {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
        <Lock className="size-4 shrink-0" aria-hidden />
        {lastSaved}. Only the credit analyst holding the application changes it, while it&apos;s with them.
      </p>
    )
  }
  return (
    <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/95 px-4 py-3 shadow-lg backdrop-blur">
      <span className="text-sm text-muted-foreground">{isDirty ? "Unsaved changes" : lastSaved}</span>
      <Button type="submit" disabled={isPending || (!isDirty && analysis.saved)}>
        {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
        Save appraisal
      </Button>
    </div>
  )
}
