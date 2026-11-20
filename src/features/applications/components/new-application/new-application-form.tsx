"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, ArrowRight, Loader2, Save, Send } from "lucide-react"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { FormProvider, useForm } from "react-hook-form"
import { toast } from "sonner"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { formatNaira, nairaToKobo } from "@/lib/format/money"
import { cn } from "@/lib/utils"
import { useCreateApplication, useCustomerAccount, useSaveDraft } from "../../hooks/use-applications"
import { GUARANTOR_LIMITS } from "../../schemas/business"
import type { Application } from "../../types"
import { accountReady } from "./account-lookup"
import { AffordabilityPreview } from "./affordability-preview"
import { CollateralStep } from "./collateral-step"
import { DocumentsStep } from "./documents-step"
import { formValuesFrom } from "./from-application"
import { ApplicantStep, IncomeStep, LoanStep } from "./intake-steps"
import { emptyGuarantor, emptyNextOfKin } from "./list-schemas"
import { PartiesStep } from "./parties-step"
import { ReviewStep } from "./review-step"
import { formSchema, type FormValues } from "./schema"
import { StatementsStep } from "./statements-step"
import { StepProgress, StepRail } from "./step-rail"
import {
  APPLICANT_STEP,
  COLLATERAL_STEP,
  DOCUMENTS_STEP,
  INCOME_STEP,
  PARTIES_STEP,
  STEP_FIELDS,
  STEPS,
  stepsFor,
} from "./steps"
import { toInput } from "./to-input"
import { useIntakeProducts } from "./use-intake-products"

interface NewApplicationFormProps {
  defaultBranchId?: string
  /** A saved draft to continue. Its details fill the form and saving updates it instead of creating another. */
  draft?: Application
}

/** The blank form for a new application. */
function blankValues(branchId: string): FormValues {
  return {
    segment: "retail",
    productId: "",
    amount: "",
    tenor: "",
    purpose: "",
    branchId,
    accountNumber: "",
    phone: "",
    email: "",
    address: "",
    state: "",
    guarantors: Array.from({ length: GUARANTOR_LIMITS.min }, emptyGuarantor),
    nextOfKin: emptyNextOfKin(),
    collateral: [],
    documents: [],
    statements: [],
  }
}

/** Where a draft picks up: the first step that still has something missing. */
function startingStep(draft: Application | undefined): number {
  if (!draft) return 0
  if (draft.guarantors.length < GUARANTOR_LIMITS.min || !draft.nextOfKin) return PARTIES_STEP
  if (!draft.documents.length || draft.documents.some((d) => !d.description || !d.owner)) return DOCUMENTS_STEP
  return STEPS.length - 1
}

/** The parts still incomplete, in plain words for the review step. Read from the form's own validation. */
function missingParts(values: FormValues): string[] {
  const result = formSchema.safeParse(values)
  if (result.success) return []
  const lists = new Set(result.error.issues.map((issue) => issue.path[0]))
  const missing: string[] = []
  if (lists.has("statements") || lists.has("monthlyRevenue")) missing.push("statements of account, read")
  if (lists.has("guarantors") || lists.has("nextOfKin")) missing.push("guarantor or next-of-kin details")
  if (lists.has("collateral")) missing.push("collateral details")
  if (lists.has("documents")) missing.push("documents and their descriptions")
  return missing
}

/** The intake wizard, for a new application or to finish a saved draft. */
export function NewApplicationForm({ defaultBranchId = "", draft }: NewApplicationFormProps) {
  const router = useRouter()
  const create = useCreateApplication()
  const update = useSaveDraft(draft?.id ?? "")
  const save = draft ? update : create
  const pending = save.isPending
  const [step, setStep] = useState(() => startingStep(draft))
  // Every step of a draft has been through once, so any of them can be revisited.
  const [furthest, setFurthest] = useState(draft ? STEPS.length - 1 : 0)
  // Which way the step content slides in.
  const [direction, setDirection] = useState<"forward" | "back">("forward")
  const scroller = useRef<HTMLDivElement>(null)
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: draft ? formValuesFrom(draft) : blankValues(defaultBranchId),
  })
  const segment = form.watch("segment")
  const { products } = useIntakeProducts(segment)
  const product = products.find((p) => p.id === form.watch("productId"))
  const accountNumber = form.watch("accountNumber") ?? ""
  const account = useCustomerAccount(accountNumber)
  // Until the applicant details come from a matching account, the later steps stay locked.
  const accountIsReady = accountReady(account.data, segment, {
    bvn: form.watch("bvn"),
    promoterBvn: form.watch("promoterBvn"),
  })
  const reachable = accountIsReady ? furthest : Math.min(furthest, APPLICANT_STEP)

  const next = async () => {
    // The account card already says why it can't be used (not found, or the wrong kind).
    if (step === APPLICANT_STEP && !accountIsReady) {
      form.setFocus("accountNumber")
      return
    }
    const ok = await form.trigger(STEP_FIELDS[segment][step], { shouldFocus: true })
    if (!ok) return
    if (step === 0 && product) {
      const amount = nairaToKobo(Number(form.getValues("amount")))
      const tenor = Number(form.getValues("tenor"))
      if (amount < product.minAmount || amount > product.maxAmount) {
        form.setError(
          "amount",
          { message: `${product.name} lends ${formatNaira(product.minAmount)} – ${formatNaira(product.maxAmount)}` },
          { shouldFocus: true },
        )
        return
      }
      if (tenor < product.minTenorMonths || tenor > product.maxTenorMonths) {
        form.setError(
          "tenor",
          { message: `Tenor must be ${product.minTenorMonths}–${product.maxTenorMonths} months` },
          { shouldFocus: true },
        )
        return
      }
    }
    goTo(Math.min(step + 1, STEPS.length - 1))
  }

  const goTo = (index: number) => {
    setDirection(index < step ? "back" : "forward")
    setStep(index)
    setFurthest((f) => Math.max(f, index))
    scroller.current?.scrollTo({ top: 0, behavior: "smooth" })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const saveDraft = async () => {
    // A draft needs the loan, account, applicant and income details; parties and documents can follow.
    const ok = await form.trigger(STEP_FIELDS[segment].slice(0, PARTIES_STEP).flat(), { shouldFocus: true })
    if (!ok) {
      toast.error("Complete the loan, account, applicant and income details to save a draft")
      return
    }
    try {
      const app = await save.mutateAsync(toInput(form.getValues(), true))
      toast.success(`Draft ${app.reference} saved`)
      router.push(`/applications/${app.id}`)
    } catch {
      // The error modal explains what went wrong.
    }
  }

  const submit = form.handleSubmit(
    async (values) => {
      try {
        const app = await save.mutateAsync(toInput(values, false))
        toast.success(`Application ${app.reference} sent to verification`)
        router.push(`/applications/${app.id}`)
      } catch {
        // The error modal explains what went wrong.
      }
    },
    // The problems are on earlier steps; the review step lists which.
    () => toast.error("Some details are missing — save as a draft, or complete them to submit"),
  )

  return (
    <div className="flex flex-col gap-6 lg:h-[calc(100svh-8.5rem)]">
      <PageHeader
        title={draft ? `Continue ${draft.reference}` : "New application"}
        description={
          draft
            ? "Finish the draft, then submit it to verification. Save as a draft to come back to it later."
            : "Capture a Retail or SME loan application. It goes to verification as soon as you submit."
        }
      />
      <div className="grid gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[19rem_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
        <div className="lg:min-h-0">
          <div className="hidden h-full lg:block">
            <StepRail steps={stepsFor(segment)} step={step} furthest={reachable} onStep={goTo} className="h-full" />
          </div>
          <div className="lg:hidden">
            <StepProgress steps={stepsFor(segment)} step={step} />
          </div>
        </div>
        <FormProvider {...form}>
          <form
            onSubmit={(e) => (step === STEPS.length - 1 ? void submit(e) : (e.preventDefault(), void next()))}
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
              <div
                key={step}
                className={cn(
                  "flex min-h-full flex-col gap-5 duration-300 ease-out animate-in fade-in [&>*:last-child]:flex-1",
                  direction === "forward" ? "slide-in-from-right-6" : "slide-in-from-left-6",
                )}
              >
                {step === 0 && <LoanStep />}
                {step === APPLICANT_STEP && <ApplicantStep segment={segment} />}
                {step === INCOME_STEP && segment === "retail" && <IncomeStep />}
                {step === INCOME_STEP && segment === "sme" && <StatementsStep />}
                {step === INCOME_STEP && <AffordabilityPreview product={product} />}

                {step === PARTIES_STEP && <PartiesStep />}
                {step === COLLATERAL_STEP && <CollateralStep />}
                {step === DOCUMENTS_STEP && <DocumentsStep />}

                {step === STEPS.length - 1 && (
                  <ReviewStep
                    values={form.getValues()}
                    productName={product?.name}
                    product={product}
                    guarantors={form.getValues("guarantors").length}
                    documents={form.getValues("documents").length}
                    missing={missingParts(form.getValues())}
                  />
                )}
              </div>
            </div>

            {/* Pinned under the form on desktop; floats at the bottom of the screen on small ones. */}
            <div className="sticky bottom-4 z-10 flex shrink-0 items-center justify-between gap-2 rounded-2xl border border-border/80 bg-card/90 px-4 py-3 shadow-[0_12px_32px_-12px_rgb(16_24_40/0.18)] backdrop-blur-md">
              <Button type="button" variant="ghost" onClick={() => goTo(step - 1)} disabled={step === 0 || pending}>
                <ArrowLeft aria-hidden /> Back
              </Button>
              <div className="flex gap-2">
                {step >= PARTIES_STEP && (
                  <Button type="button" variant="outline" onClick={saveDraft} disabled={pending}>
                    <Save aria-hidden /> Save as draft
                  </Button>
                )}
                {step < STEPS.length - 1 ? (
                  <Button type="submit">
                    Continue <ArrowRight aria-hidden />
                  </Button>
                ) : (
                  <Button type="submit" disabled={pending}>
                    {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
                    Send to verification
                  </Button>
                )}
              </div>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>
  )
}
