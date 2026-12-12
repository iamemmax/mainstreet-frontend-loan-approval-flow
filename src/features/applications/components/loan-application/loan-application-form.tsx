"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, ArrowRight, Eye, FilePlus, List, Loader2, Save, Send } from "lucide-react"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { FormProvider, useForm } from "react-hook-form"
import { toast } from "sonner"
import { PageHeader } from "@/components/shared/page-header"
import { SuccessModal } from "@/components/shared/success-modal"
import { Button } from "@/components/ui/button"
import { useCreateLoan } from "@/features/api/loans/create-loan"
import { useUpdateLoan } from "@/features/api/loans/update-loan"
import type { AccountVerification } from "@/features/api/types/account-verification/account-verification.types"
import type { Loan, LoanDetail } from "@/features/api/types/loans/loans.types"
import { StepProgress, StepRail } from "../new-application/step-rail"
import { ApplicantStep } from "./applicant-step"
import { CollateralStep } from "./collateral-step"
import { FilesStep } from "./files-step"
import { firstStepWithError, loanFitsProduct, submittedFacts } from "./form-helpers"
import { verifiedFromLoan } from "./from-loan"
import { LoanStep, useChosenProduct } from "./loan-step"
import { PartiesStep } from "./parties-step"
import { SkipGuarantorsButton } from "./skip-guarantors"
import { ReviewStep } from "./review-step"
import { StepTransition } from "./step-transition"
import { blankApplication, loanApplicationFormSchema, type LoanApplicationFormValues } from "./schema"
import {
  APPLICANT_STEP,
  COLLATERAL_STEP,
  FILES_STEP,
  LOAN_STEP_FIELDS,
  LOAN_STEPS,
  PARTIES_STEP,
  REVIEW_STEP,
} from "./steps"
import { toLoanRequest } from "./to-request"

interface LoanApplicationFormProps {
  /** The application being edited and its starting values; left out for a new application. */
  editing?: { loan: LoanDetail; values: LoanApplicationFormValues }
}

/**
 * A loan application, booked with the loans API in one request: the loan, the verified applicant, next of kin and
 * guarantors, collateral, then documents and statements, which go to storage as they're picked. With `editing`, it
 * opens on the booked application, every step reachable, and saves it back whole.
 */
export function LoanApplicationForm({ editing }: LoanApplicationFormProps) {
  const router = useRouter()
  const [step, setStep] = useState(0)
  // Any step up to the furthest reached can be revisited; all of them when editing.
  const [furthest, setFurthest] = useState(editing ? REVIEW_STEP : 0)
  // Which way the step content slides in.
  const [direction, setDirection] = useState<"forward" | "back">("forward")
  // An edited application's account was verified when it was booked.
  const [verified, setVerified] = useState<AccountVerification | null>(() =>
    editing ? verifiedFromLoan(editing.loan) : null,
  )
  // The booked application, shown in the success modal; null until submitted.
  const [submitted, setSubmitted] = useState<{ loan: Loan; applicantName: string } | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const form = useForm<LoanApplicationFormValues>({
    resolver: zodResolver(loanApplicationFormSchema),
    mode: "onTouched",
    defaultValues: editing?.values ?? blankApplication(),
  })
  const product = useChosenProduct(form.control)
  const { mutate: createLoan, isPending: isCreating } = useCreateLoan()
  const { mutate: updateLoan, isPending: isUpdating } = useUpdateLoan()
  const isPending = isCreating || isUpdating
  // Read on every render so the form tracks it from the start, not only once the Save button shows.
  const { isDirty } = form.formState

  const goTo = (index: number) => {
    setDirection(index < step ? "back" : "forward")
    setStep(index)
    setFurthest((reached) => Math.max(reached, index))
    scroller.current?.scrollTo({ top: 0, behavior: "smooth" })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const next = async () => {
    const isValid = await form.trigger(LOAN_STEP_FIELDS[step], { shouldFocus: true })
    if (!isValid) return
    if (step === 0 && !loanFitsProduct(form, product)) return
    if (step === APPLICANT_STEP && verified?.account_number !== form.getValues("loan_applicant.account_number")) {
      toast.error("Verify the account number first")
      form.setFocus("loan_applicant.account_number")
      return
    }
    goTo(step + 1)
  }

  const submit = form.handleSubmit(
    (values) => {
      const applicantName = `${values.loan_applicant.first_name} ${values.loan_applicant.last_name}`.trim()
      const onSuccess = (loan: Loan) => setSubmitted({ loan, applicantName })
      if (editing) {
        updateLoan({ id: editing.loan.id, input: toLoanRequest(values, editing.loan) }, { onSuccess })
      } else {
        createLoan(toLoanRequest(values), { onSuccess })
      }
    },
    (errors) => {
      toast.error("Some details still need attention")
      goTo(firstStepWithError(errors))
    },
  )

  const viewApplications = () => router.push("/applications")
  const viewApplication = () => router.push(`/applications/${editing?.loan.id}`)

  /** Clears everything for the next application, back on the first step. */
  const startAnother = () => {
    form.reset(blankApplication())
    setVerified(null)
    setStep(0)
    setFurthest(0)
    setSubmitted(null)
  }

  return (
    <div className="flex flex-col gap-6 lg:h-[calc(100svh-8.5rem)]">
      {editing ? (
        <SuccessModal
          open={submitted !== null}
          onClose={viewApplication}
          title="Changes saved"
          description={submitted && `${submitted.applicantName}'s application is up to date.`}
          facts={submitted ? submittedFacts(submitted.loan, submitted.applicantName) : undefined}
          primaryAction={{ label: "View application", icon: Eye, onClick: viewApplication }}
        />
      ) : (
        <SuccessModal
          open={submitted !== null}
          onClose={viewApplications}
          title="Application submitted"
          description={submitted && `${submitted.applicantName}'s application is booked and on its way for review.`}
          facts={submitted ? submittedFacts(submitted.loan, submitted.applicantName) : undefined}
          primaryAction={{ label: "View applications", icon: List, onClick: viewApplications }}
          secondaryAction={{ label: "Start another", icon: FilePlus, onClick: startAnother }}
        />
      )}
      <PageHeader
        title={editing ? `Edit ${editing.loan.reference}` : "New application"}
        description={
          editing
            ? "Change what needs changing, then save. Changing a BVN, NIN, ID or name clears its identity check."
            : "Capture a Retail or SME loan application. It's booked as soon as you submit."
        }
      />
      <div className="grid gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[19rem_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
        <div className="lg:min-h-0">
          <div className="hidden h-full lg:block">
            <StepRail steps={LOAN_STEPS} step={step} furthest={furthest} onStep={goTo} className="h-full" />
          </div>
          <div className="lg:hidden">
            <StepProgress steps={LOAN_STEPS} step={step} />
          </div>
        </div>
        <FormProvider {...form}>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (step === REVIEW_STEP) void submit(event)
              else void next()
            }}
            noValidate
            className="flex min-w-0 flex-col gap-5 lg:min-h-0"
          >
            {/*
              The only part that scrolls. A 1px inset keeps card borders and focus rings from being clipped.
              `relative` keeps hidden helpers (e.g. a dropdown's native <select>) inside, so the page never scrolls.
            */}
            <div
              ref={scroller}
              className="relative -m-1 p-1 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-width:thin]"
            >
              <StepTransition step={step} direction={direction}>
                {step === 0 && <LoanStep />}
                {step === APPLICANT_STEP && (
                  <ApplicantStep verified={verified} onVerified={setVerified} isEditing={Boolean(editing)} />
                )}
                {step === PARTIES_STEP && <PartiesStep />}
                {step === COLLATERAL_STEP && <CollateralStep />}
                {step === FILES_STEP && <FilesStep />}
                {step === REVIEW_STEP && <ReviewStep values={form.getValues()} product={product} />}
              </StepTransition>
            </div>

            {/* Pinned under the form on desktop; floats at the bottom of the screen on small ones. */}
            <div className="sticky bottom-4 z-10 flex shrink-0 items-center justify-between gap-2 rounded-2xl border border-border/80 bg-card/90 px-4 py-3 shadow-[0_12px_32px_-12px_rgb(16_24_40/0.18)] backdrop-blur-md">
              <Button type="button" variant="ghost" onClick={() => goTo(step - 1)} disabled={step === 0 || isPending}>
                <ArrowLeft aria-hidden /> Back
              </Button>
              {step < REVIEW_STEP ? (
                <div className="flex items-center gap-2">
                  {step === PARTIES_STEP && <SkipGuarantorsButton onSkipped={() => goTo(step + 1)} />}
                  <Button type="submit">
                    Continue <ArrowRight aria-hidden />
                  </Button>
                </div>
              ) : (
                <SubmitButton isPending={isPending} isEditing={Boolean(editing)} isDirty={isDirty} />
              )}
            </div>
          </form>
        </FormProvider>
      </div>
    </div>
  )
}

/** Submit for a new application; Save for an edit, which needs something changed first. */
function SubmitButton({ isPending, isEditing, isDirty }: { isPending: boolean; isEditing: boolean; isDirty: boolean }) {
  const Icon = isEditing ? Save : Send
  return (
    <Button type="submit" disabled={isPending || (isEditing && !isDirty)}>
      {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Icon aria-hidden />}
      {isEditing ? "Save changes" : "Submit application"}
    </Button>
  )
}
