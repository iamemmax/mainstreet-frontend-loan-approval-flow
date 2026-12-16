"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Send } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { MODAL_CONTENT, ModalBody, ModalFooter, ModalHeader, ModalNote } from "@/components/shared/modal"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { useAdvanceLoan } from "@/features/api/loans/advance-loan"
import { loanAdvanceInputSchema } from "@/features/api/schemas/loans/loans.schema"
import type { CurrentUser } from "@/features/api/types/auth/auth.types"
import type { LoanAdvanceInput, LoanDetail } from "@/features/api/types/loans/loans.types"
import { useAuth } from "@/features/auth/hooks/AuthContext"
import { useLoanRoute } from "../../hooks/use-loan-route"
import { SEND_TO_LABEL, STAGE_HOLDER } from "../../utils/loan-access"
import { SetPinStep, useConfirmMoveWithPin, type PinProblem } from "./move-pin"
import { LoanDecisionForm, type LoanDecision } from "./loan-decision-form"
import { ReturnLoanForm } from "./return-loan-form"

/** A move confirmed in this dialog: send on, send back, or one of the committee and disbursement decisions. */
export type LoanMove = "advance" | "return" | LoanDecision

interface MoveLoanDialogProps {
  loan: LoanDetail
  /** The move to confirm; null keeps the dialog closed. */
  move: LoanMove | null
  onClose: () => void
}

/**
 * Confirms sending an application to the next stage, or back to an earlier one with what to fix, with the user's
 * security PIN. Someone without a PIN (or whose PIN locked) sets one first, then carries on with the move.
 */
export function MoveLoanDialog({ loan, move, onClose }: MoveLoanDialogProps) {
  return (
    <Dialog open={move !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={MODAL_CONTENT}>
        {/* Mounted only while open, so the note and PIN start empty each time. */}
        {move && <MoveLoanContent loan={loan} move={move} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

/** The move's form, or setting the PIN when the user has none yet or theirs is locked. */
function MoveLoanContent({ loan, move, onClose }: { loan: LoanDetail; move: LoanMove; onClose: () => void }) {
  const {
    authState: { user },
    authDispatch,
  } = useAuth()
  const [pinProblem, setPinProblem] = useState<PinProblem | null>(null)
  const problem = pinProblem ?? (user && !user.has_pin ? "pin_not_set" : null)

  const onPinSaved = (updated: CurrentUser) => {
    authDispatch?.({ type: "LOGIN", payload: updated })
    setPinProblem(null)
    toast.success("PIN set. Enter it to confirm.")
  }

  if (problem) return <SetPinStep problem={problem} onSaved={onPinSaved} onCancel={onClose} />
  if (move === "advance") return <AdvanceLoanForm loan={loan} onDone={onClose} onPinProblem={setPinProblem} />
  if (move === "return") return <ReturnLoanForm loan={loan} onDone={onClose} onPinProblem={setPinProblem} />
  return <LoanDecisionForm loan={loan} decision={move} onDone={onClose} onPinProblem={setPinProblem} />
}

/** Sends the application on to the next stage of its flow, with an optional note for whoever gets it. */
function AdvanceLoanForm({
  loan,
  onDone,
  onPinProblem,
}: {
  loan: LoanDetail
  onDone: () => void
  onPinProblem: (problem: PinProblem) => void
}) {
  const { next } = useLoanRoute(loan)
  const actionLabel = next ? SEND_TO_LABEL[next] : "Send on"
  const form = useForm<LoanAdvanceInput>({
    resolver: zodResolver(loanAdvanceInputSchema),
    defaultValues: { reason: "" },
  })
  const { mutateAsync: advance, isPending } = useAdvanceLoan()
  const confirmWithPin = useConfirmMoveWithPin(onPinProblem)

  const onSubmit = (input: LoanAdvanceInput) => {
    confirmWithPin({
      title: actionLabel,
      icon: Send,
      facts: [
        { label: "Application", value: <span className="font-mono">{loan.reference}</span> },
        { label: "Goes to", value: next ? STAGE_HOLDER[next] : "The next stage" },
      ],
      confirmLabel: actionLabel,
      run: async (pin) => {
        const moved = await advance({ id: loan.id, input: { ...input, pin } })
        toast.success(`${moved.reference} sent to ${STAGE_HOLDER[moved.stage]}`)
        onDone()
      },
    })
  }

  return (
    <>
      <ModalHeader icon={Send} tone="primary" title={`${actionLabel}?`} description={loan.reference} />
      <Form {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <ModalBody>
            <ModalNote tone="warning">
              It moves to {next ? STAGE_HOLDER[next] : "the next stage"}. After that you can view it, but not change it.
            </ModalNote>
            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note for the next stage (optional)</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} autoFocus placeholder="e.g. All documents attached." />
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
              {isPending ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
              {actionLabel}
            </Button>
          </ModalFooter>
        </form>
      </Form>
    </>
  )
}
