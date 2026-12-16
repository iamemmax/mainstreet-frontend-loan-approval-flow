"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Banknote, BadgeCheck, ChevronsUp, Loader2, type LucideIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { ModalBody, ModalFooter, ModalHeader, ModalNote, type ModalTone } from "@/components/shared/modal"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { useDisburseLoan } from "@/features/api/loans/disburse-loan"
import { useFinalApproveLoan } from "@/features/api/loans/final-approve-loan"
import { useRecommendLoan } from "@/features/api/loans/recommend-loan"
import { loanDecisionInputSchema } from "@/features/api/schemas/loans/loans.schema"
import type { LoanDecisionInput, LoanDetail } from "@/features/api/types/loans/loans.types"
import { useConfirmMoveWithPin, type PinProblem } from "./move-pin"

/** The committee and disbursement decisions, each confirmed with the PIN. */
export type LoanDecision = "recommend" | "final-approval" | "disburse"

/** How each decision reads in its dialog. */
interface DecisionCopy {
  title: string
  icon: LucideIcon
  tone: ModalTone
  /** What happens once it's confirmed. */
  note: string
  placeholder: string
}

/** The MCC level after this one, e.g. 2 from level 1. */
function nextMccLevel(loan: LoanDetail): number {
  return (loan.mcc_stage ?? 1) + 1
}

/** The dialog's words for one decision on this application. */
function decisionCopy(decision: LoanDecision, loan: LoanDetail): DecisionCopy {
  if (decision === "recommend") {
    const level = nextMccLevel(loan)
    return {
      title: `Recommend to MCC level ${level}`,
      icon: ChevronsUp,
      tone: "primary",
      note: `It moves to MCC level ${level}, and the MCC is told. After that you can view it, but not change it.`,
      placeholder: "e.g. Strong turnover; recommend as booked.",
    }
  }
  if (decision === "final-approval") {
    return {
      title: "Give final approval",
      icon: BadgeCheck,
      tone: "success",
      note: "The applicant is emailed the loan offer, with the latest pending counter offer's terms if there is one, and a PIN to accept or decline it. It waits for their answer.",
      placeholder: "e.g. Approved as recommended.",
    }
  }
  return {
    title: "Disburse this loan",
    icon: Banknote,
    tone: "success",
    note: "It's marked as disbursed and can't change again.",
    placeholder: "e.g. Paid to the applicant's account.",
  }
}

/** Runs the chosen decision and returns its toast: what happened, and the offer's PIN outside production. */
function useRunDecision(decision: LoanDecision) {
  const recommend = useRecommendLoan()
  const finalApprove = useFinalApproveLoan()
  const disburse = useDisburseLoan()
  const isPending = recommend.isPending || finalApprove.isPending || disburse.isPending

  const run = async (id: string, input: LoanDecisionInput & { pin: string }) => {
    if (decision === "recommend") {
      const moved = await recommend.mutateAsync({ id, input })
      toast.success(`${moved.reference} recommended to MCC level ${moved.mcc_stage ?? ""}`.trim())
      return
    }
    if (decision === "final-approval") {
      const approved = await finalApprove.mutateAsync({ id, input })
      toast.success(`${approved.reference} approved. The loan offer is on its way to the applicant.`, {
        description: approved.offer_pin ? `The offer's PIN is ${approved.offer_pin}.` : undefined,
        duration: approved.offer_pin ? 30_000 : undefined,
      })
      return
    }
    const paid = await disburse.mutateAsync({ id, input })
    toast.success(`${paid.reference} disbursed`)
  }
  return { run, isPending }
}

/**
 * Confirms a committee or disbursement decision (recommend to the next MCC level, give the final approval, or
 * disburse), with an optional note kept in the stage history, then the user's security PIN.
 */
export function LoanDecisionForm({
  loan,
  decision,
  onDone,
  onPinProblem,
}: {
  loan: LoanDetail
  decision: LoanDecision
  onDone: () => void
  onPinProblem: (problem: PinProblem) => void
}) {
  const copy = decisionCopy(decision, loan)
  const form = useForm<LoanDecisionInput>({
    resolver: zodResolver(loanDecisionInputSchema),
    defaultValues: { reason: "" },
  })
  const { run, isPending } = useRunDecision(decision)
  const confirmWithPin = useConfirmMoveWithPin(onPinProblem)

  const onSubmit = (input: LoanDecisionInput) => {
    confirmWithPin({
      title: copy.title,
      icon: copy.icon,
      facts: [{ label: "Application", value: <span className="font-mono">{loan.reference}</span> }],
      confirmLabel: copy.title,
      run: async (pin) => {
        await run(loan.id, { ...input, pin })
        onDone()
      },
    })
  }

  const Icon = copy.icon
  return (
    <>
      <ModalHeader icon={Icon} tone={copy.tone} title={`${copy.title}?`} description={loan.reference} />
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <ModalBody>
            <ModalNote tone="warning">{copy.note}</ModalNote>
            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note (optional)</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} autoFocus placeholder={copy.placeholder} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </ModalBody>
          <ModalFooter aside="Recorded in the stage history">
            <Button type="button" variant="outline" onClick={onDone} disabled={isPending}>
              Not now
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Icon aria-hidden />}
              {copy.title}
            </Button>
          </ModalFooter>
        </form>
      </Form>
    </>
  )
}
